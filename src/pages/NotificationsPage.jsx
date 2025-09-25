import React, { useEffect, useState } from "react";
import axios from "axios";
import styles from "./NotificationsPage.module.css";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const token = localStorage.getItem("token");
  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get(`${API_URL}/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications(
        res.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      );
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  const markAsRead = async (id) => {
    try {
      await axios.put(`${API_URL}/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchNotifications();
    } catch (err) {
      console.error("Error marking read:", err);
    }
  };

  const deleteNotification = async (id) => {
    try {
      await axios.delete(`${API_URL}/notifications/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchNotifications();
    } catch (err) {
      console.error("Error deleting:", err);
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Notifications</h1>
      {notifications.length === 0 ? (
        <p className={styles.noNotifications}>No notifications.</p>
      ) : (
        <ul className={styles.list}>
          {notifications.map((n) => (
            <li
              key={n._id}
              className={`${styles.item} ${n.isRead ? styles.read : styles.unread}`}
            >
              <div className={styles.info}>
                <strong>{n.title}</strong> - {n.message}
                <br />
                <small>
                  {n.projectId?.name ? `Project: ${n.projectId.name}` : ""}
                  {n.materialId?.name ? ` | Material: ${n.materialId.name}` : ""}
                  {" | "}
                  {new Date(n.createdAt).toLocaleString()}
                </small>
              </div>
              <div className={styles.actions}>
                {!n.isRead && (
                  <button
                    className={styles.readBtn}
                    onClick={() => markAsRead(n._id)}
                  >
                    Mark as Read
                  </button>
                )}
                <button
                  className={styles.deleteBtn}
                  onClick={() => deleteNotification(n._id)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
