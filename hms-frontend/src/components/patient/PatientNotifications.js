// src/components/patient/PatientNotifications.js
import React, { useEffect, useState } from "react";
import {
  Paper, Typography, List, ListItem, ListItemText, ListItemSecondaryAction,
  IconButton, Chip, Stack, Backdrop, CircularProgress, Button
} from "@mui/material";
import { MarkEmailRead, Refresh } from "@mui/icons-material";
import moment from "moment";
import API from "../../api";

const PatientNotifications = () => {
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await API.get("/notifications", { params: { page: 0, size: 200, sortBy: "notificationDateTime" } });
      setNotifications(res.data?.content || res.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const markRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/read`);
      await load();
    } catch (e) { console.error(e); }
  };

  useEffect(() => { load(); }, []);

  return (
    <Paper sx={{ p: 2, bgcolor: "#fafafa", borderRadius: 2 }}>
      <Backdrop open={loading}><CircularProgress /></Backdrop>

      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
        <Typography variant="h5" sx={{ color: "#424242", fontWeight: 700 }}>
          Notifications
        </Typography>
        <Button startIcon={<Refresh />} onClick={load}>Refresh</Button>
      </Stack>

      <List>
        {notifications.map((n) => (
          <ListItem key={n.id} divider>
            <ListItemText
              primary={
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="subtitle1" sx={{ color: "#212121" }}>{n.title || "Notification"}</Typography>
                  {!n.read && <Chip label="New" size="small" color="warning" />}
                </Stack>
              }
              secondary={`${n.message || ""} • ${moment(n.notificationDateTime).fromNow()}`}
            />
            <ListItemSecondaryAction>
              {!n.read && (
                <IconButton onClick={() => markRead(n.id)} title="Mark as read">
                  <MarkEmailRead />
                </IconButton>
              )}
            </ListItemSecondaryAction>
          </ListItem>
        ))}
        {notifications.length === 0 && (
          <Typography align="center" sx={{ color: "#757575" }}>No notifications</Typography>
        )}
      </List>
    </Paper>
  );
};

export default PatientNotifications;
