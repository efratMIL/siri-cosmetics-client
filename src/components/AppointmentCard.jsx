import React from "react";
import { Box, Typography, Button } from "@mui/material";
import { colors } from "../context/globals";

export default function AppointmentCard({ appointment, onViewDetails }) {
  return (
    <Box
      sx={{
        p: 2,
        mb: 1.5,
        borderRadius: 2,
        border: "1px solid " + colors.shadow,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <Box>
        <Typography variant="body2">
          {new Date(appointment.date).toLocaleString()}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {appointment.appointmentTypeId?.name || "Service"} — status:{" "}
          {appointment.status}
        </Typography>
      </Box>
      <Button
        size="small"
        variant="outlined"
        onClick={() => onViewDetails(appointment)}
      >
        View Details
      </Button>
    </Box>
  );
}
