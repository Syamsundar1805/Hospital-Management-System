// src/components/ui/SpecializationCard.js
import React from 'react';
import { Card, CardContent, CardMedia, Typography } from '@mui/material';
import { motion } from 'framer-motion';

const SpecializationCard = ({ specialization }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.05, boxShadow: '0px 10px 20px rgba(0, 0, 0, 0.1)' }}
      whileTap={{ scale: 0.95 }}
      className="cursor-pointer"
    >
      <Card className="rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 bg-white">
        <CardMedia
          component="img"
          height="140"
          image={specialization.image || 'https://via.placeholder.com/140'}
          alt={specialization.name}
          className="object-cover h-40 rounded-t-xl"
        />
        <CardContent className="p-4">
          <Typography gutterBottom variant="h6" component="div" className="font-semibold text-center text-teal-700">
            {specialization.name}
          </Typography>
          <Typography variant="body2" className="text-gray-600 text-center">
            {specialization.description}
          </Typography>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default SpecializationCard;