"use client";

import { useState, useEffect, FormEvent } from "react";

interface Student {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  course: string;
  enrollmentDate: string;
  status: string;
}

const COURSES = [
  "Computer Science",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "English",
  "History",
];

const STATUSES = ["Active", "Inactive", "On Leave"];

export default function Home() {
  const [students, setStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    course: "",
    enrollmentDate: new Date().toISOString().split("T")[0],
    status: "Active",
  });

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => setAlert(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  async function loadStudents() {
    try {
      const res = await fetch("/api/students");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setStudents(data);
    } catch {
      showAlert("error", "Failed to load students");
    }
  }

  function showAlert(type: "success" | "error", message: string) {
    setAlert({ type, message });
  }

  function resetForm() {
    setFormData({
      name: "",
      email: "",
      phone: "",
      course: "",
      enrollmentDate: new Date().toISOString().split("T")[0],
      status: "Active",
    });
    setEditingId(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.course || !formData.enrollmentDate) {
      showAlert("error", "Please fill in all required fields");
      return;
    }

    try {
      let res: Response;

      if (editingId) {
        res = await fetch(`/api/students/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
      } else {
        res = await fetch("/api/students", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
      }

      if (res.ok) {
        showAlert(
          "success",
          editingId
            ? "Student updated successfully"
            : "Student added successfully"
        );
        resetForm();
        loadStudents();
      } else {
        const err = await res.json();
        showAlert("error", err.error || "Failed to save student");
      }
    } catch {
      showAlert("error", "An error occurred while saving the student");
    }
  }

  function editStudent(student: Student) {
    setEditingId(student.id);
    setFormData({
      name: student.name,
      email: student.email,
      phone: student.phone || "",
      course: student.course,
      enrollmentDate: student.enrollmentDate.split("T")[0],
      status: student.status,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteStudent(id: number) {
    if (!confirm("Are you sure you want to delete this student?")) return;

    try {
      const res = await fetch(`/api/students/${id}`, { method: "DELETE" });
      if (res.ok) {
        showAlert("success", "Student deleted successfully");
        loadStudents();
      } else {
        showAlert("error", "Failed to delete student");
      }
    } catch {
      showAlert("error", "An error occurred while deleting the student");
    }
  }

  function formatDate(dateString: string) {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container">
      <header>
        <h1>📚 Student Management System</h1>
        <p>Manage student records efficiently</p>
      </header>

      <main>
        {alert && (
          <div className={`alert alert-${alert.type}`}>{alert.message}</div>
        )}

        {/* Add/Edit Student Form */}
        <section className="form-section">
          <h2>{editingId ? "Edit Student" : "Add New Student"}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Name *</label>
              <input
                type="text"
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email *</label>
              <input
                type="email"
                id="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone</label>
              <input
                type="tel"
                id="phone"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
              />
            </div>

            <div className="form-group">
              <label htmlFor="course">Course *</label>
              <select
                id="course"
                value={formData.course}
                onChange={(e) =>
                  setFormData({ ...formData, course: e.target.value })
                }
                required
              >
                <option value="">Select a course</option>
                {COURSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="enrollmentDate">Enrollment Date *</label>
              <input
                type="date"
                id="enrollmentDate"
                value={formData.enrollmentDate}
                onChange={(e) =>
                  setFormData({ ...formData, enrollmentDate: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-buttons">
              <button type="submit" className="btn btn-primary">
                {editingId ? "Update Student" : "Add Student"}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={resetForm}
              >
                Clear Form
              </button>
            </div>
          </form>
        </section>

        {/* Students List */}
        <section className="list-section">
          <div className="list-header">
            <h2>Students List</h2>
            <input
              type="text"
              className="search-box"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {filteredStudents.length === 0 ? (
            <p className="no-data">
              No students found. Add your first student!
            </p>
          ) : (
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Course</th>
                    <th>Enrollment Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td>{student.id}</td>
                      <td>{student.name}</td>
                      <td>{student.email}</td>
                      <td>{student.phone || "-"}</td>
                      <td>{student.course}</td>
                      <td>{formatDate(student.enrollmentDate)}</td>
                      <td>
                        <span
                          className={`status-badge status-${student.status
                            .toLowerCase()
                            .replace(" ", "-")}`}
                        >
                          {student.status}
                        </span>
                      </td>
                      <td>
                        <div className="actions">
                          <button
                            className="btn btn-sm btn-edit"
                            onClick={() => editStudent(student)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-sm btn-delete"
                            onClick={() => deleteStudent(student.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <footer>
        <p>&copy; 2026 Student Management System. All rights reserved.</p>
      </footer>
    </div>
  );
}
