import { useState } from 'react';
import datos from '../Models/noticias.json'; 

export const useGaceta = () => {
  const [noticias] = useState(datos);
  return { noticias };
};