# SOFTGROWTECH NOTES API WITH CRUD
## PROJECT DOCUMENTATION

### 🎓 Student Details
- **Student Name:** B Ranjith Kumar
- **Student ID:** SGT-26E-2412
- **Domain:** Backend Developer
- **Project Title:** SoftGrowTech Notes API with CRUD

---

### 📝 PROJECT DESCRIPTION
The **Notes API with CRUD** is a backend development project developed using Python Flask and SQLite database. The application performs Create, Read, Update, and Delete operations for managing notes efficiently. The project demonstrates REST API development, database integration, error handling, and backend fundamentals. 

Going beyond basic layouts, it features a premium glassmorphic dark-mode web application that provides instant reactivity, toast notifications, real-time client-side search, category color accents, and full in-place note editing capabilities.

---

### 🛠 TECHNOLOGIES USED
- **Backend:** Python, Flask, Flask-SQLAlchemy, Flask-CORS
- **Database:** SQLite
- **Frontend:** Semantic HTML5, Vanilla CSS3 (Glassmorphism design system), Vanilla JavaScript (ES6+), Lucide Icons
- **Version Control:** Git & GitHub

---

### ✨ MODULES / FEATURES
- **Create Notes**: Add title, content, and dynamic category tabs (Personal, Work, Idea, Important).
- **View Notes**: Beautiful masonry grid loading cards with custom glowing HSL category colors.
- **Update Notes**: Popup glassmorphic modal pre-filling existing titles and descriptions.
- **Delete Notes**: Secure confirmation warnings and non-blocking toast notifications.
- **REST API**: Standardized JSON endpoints mapping HTTP verbs to CRUD commands.
- **Database Integration**: SQLite engine mapping SQLAlchemy objects seamlessly.
- **Error Handling**: Form validation alerts, input filtering, and database rollback protections.

---

### 📡 API ENDPOINTS

| Method | Route | Description |
|---|---|---|
| **GET** | `/api/notes` | Retrieve all notes |
| **POST** | `/api/notes` | Create a new note |
| **PUT** | `/api/notes/<id>` | Update an existing note |
| **DELETE** | `/api/notes/<id>` | Delete a note |

---

### 🖼 SCREENSHOTS & USER INTERFACE

#### 1️⃣ Empty Dashboard View
Clean dark-mode interface with a glowing brand icon, creator card inputs, and elegant empty state indicators.
![Empty Dashboard State](assets/dashboard_empty.png)

#### 2️⃣ Notes Visual Grid
Notes render inside high-depth translucent cards showing timestamps and vibrant category border highlight pills.
![Notes Grid View](assets/note_card.png)

#### 3️⃣ Interactive Update Modal
Sleek modal overlay pre-populating fields and sliding into focus with a backdrop-blur background.
![Edit Note Modal](assets/edit_modal.png)

#### 4️⃣ Safe Delete Warnings
Secure warning before entries are permanently cleared from SQLite.
![Delete Confirmation Alert](assets/delete_confirm.png)

---

### 🎯 CONCLUSION
This project successfully demonstrates backend development concepts using Flask and SQLite, including CRUD operations, REST APIs, and database management.

---

### 👨‍💻 Developed By
**B Ranjith Kumar**  
Backend Developer Intern  
**SoftGrowTech**
