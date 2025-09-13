// src/components/ui/DoctorCard.js
import React from 'react';
import { Card, CardContent, CardMedia, Typography } from '@mui/material';
import { motion } from 'framer-motion';

const DoctorCard = ({ doctor }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.05, boxShadow: '0px 10px 20px rgba(0, 0, 0, 0.1)' }}
      whileTap={{ scale: 0.95 }}
      className="cursor-pointer"
    >
      <Card className="rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 text-center bg-white">
        <CardMedia
          component="img"
          height="200"
          image={doctor.image || 'https://via.placeholder.com/200'}
          alt={doctor.name}
          className="object-cover h-52 w-full rounded-t-xl"
        />
        <CardContent className="p-4">
          <Typography gutterBottom variant="h6" component="div" className="font-semibold text-teal-800">
            {doctor.name}
          </Typography>
          <Typography variant="body2" className="text-gray-600">
            {doctor.specialization}
          </Typography>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default DoctorCard;