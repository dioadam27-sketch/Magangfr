import React, { useState, useEffect } from 'react';

export const ClockWidget: React.FC = () => {
  const [time, setTime] = useState(new Date());

  // CRITICAL UPDATE: Timer set to 1000ms (1 second) to match real-time running clock
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeString = time.toLocaleTimeString('id-ID', { 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit', // Ensure seconds are displayed for "running time" effect
    timeZone: 'Asia/Jakarta' 
  }) + ' WIB';

  const dateString = time.toLocaleDateString('id-ID', { 
    weekday: 'long', 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric',
    timeZone: 'Asia/Jakarta' 
  });

  return (
    <div className="text-center mb-8">
      <h2 className="text-5xl font-extrabold text-[#0F3B7F] tracking-tight transition-all duration-300">{timeString}</h2>
      <p className="mt-2 text-gray-500 text-lg font-medium">{dateString}</p>
    </div>
  );
};