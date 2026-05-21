import os
from flask import Flask, request, jsonify, render_template
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from datetime import datetime, timezone

app = Flask(__name__)

# Database Configuration - Place database.db exactly in root workspace folder
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'database.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)
CORS(app)

# Database Model
class Note(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    content = db.Column(db.Text, nullable=False)
    category = db.Column(db.String(50), nullable=False, default='Personal')
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'content': self.content,
            'category': self.category,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

# Create Database Tables
with app.app_context():
    db.create_all()

# Home Page
@app.route('/')
def home():
    return render_template('index.html')

# CREATE NOTE
@app.route('/api/notes', methods=['POST'])
def create_note():
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Missing JSON request body'}), 400

        title = data.get('title')
        content = data.get('content')
        category = data.get('category', 'Personal')

        if not title or not title.strip():
            return jsonify({'error': 'Title is required'}), 400
        if not content or not content.strip():
            return jsonify({'error': 'Content is required'}), 400

        new_note = Note(
            title=title.strip(),
            content=content.strip(),
            category=category.strip()
        )

        db.session.add(new_note)
        db.session.commit()

        return jsonify({
            'message': 'Note Created Successfully',
            'note': new_note.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Failed to create note: {str(e)}'}), 500

# READ NOTES
@app.route('/api/notes', methods=['GET'])
def get_notes():
    try:
        # Get notes ordered by latest first
        notes = Note.query.order_by(Note.created_at.desc()).all()
        return jsonify([note.to_dict() for note in notes])
    except Exception as e:
        return jsonify({'error': f'Failed to fetch notes: {str(e)}'}), 500

# UPDATE NOTE
@app.route('/api/notes/<int:id>', methods=['PUT'])
def update_note(id):
    try:
        note = Note.query.get(id)
        if not note:
            return jsonify({'error': f'Note with ID {id} not found'}), 404

        data = request.get_json()
        if not data:
            return jsonify({'error': 'Missing JSON request body'}), 400

        title = data.get('title')
        content = data.get('content')
        category = data.get('category')

        if title is not None:
            if not title.strip():
                return jsonify({'error': 'Title cannot be empty'}), 400
            note.title = title.strip()

        if content is not None:
            if not content.strip():
                return jsonify({'error': 'Content cannot be empty'}), 400
            note.content = content.strip()

        if category is not None:
            note.category = category.strip()

        db.session.commit()

        return jsonify({
            'message': 'Note Updated Successfully',
            'note': note.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Failed to update note: {str(e)}'}), 500

# DELETE NOTE
@app.route('/api/notes/<int:id>', methods=['DELETE'])
def delete_note(id):
    try:
        note = Note.query.get(id)
        if not note:
            return jsonify({'error': f'Note with ID {id} not found'}), 404

        db.session.delete(note)
        db.session.commit()

        return jsonify({
            'message': 'Note Deleted Successfully'
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Failed to delete note: {str(e)}'}), 500

if __name__ == '__main__':
    # Run the server on all available interfaces (0.0.0.0) at port 5000
    app.run(host='0.0.0.0', port=5000, debug=True)
