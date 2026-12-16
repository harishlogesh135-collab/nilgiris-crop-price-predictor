import React, { useState } from 'react';
import type { TrackedVegetable } from '../types/dashboard';

interface VegetableVisualProps {
  name: TrackedVegetable;
  className?: string;
}

const PHOTO_MAP: Record<
  TrackedVegetable,
  { src: string; alt: string; imgClass?: string }
> = {
  Potato: {
    src: '/src/assets/images/veg_nilgiris_potato_1797351492246.jpg',
    alt: 'Freshly harvested Nilgiris hill potatoes with natural soil texture',
    imgClass: 'object-[36%_62%] scale-125',
  },
  Tomato: {
    src: '/src/assets/images/veg_nilgiris_tomato_1797351492540.jpg',
    alt: 'Fresh ripe red highland tomatoes with green stems',
    imgClass: 'object-[50%_78%] scale-125',
  },
  Cabbage: {
    src: '/src/assets/images/veg_nilgiris_cabbage_1797351492433.jpg',
    alt: 'Fresh crisp green cabbage heads with water droplets',
    imgClass: 'object-[50%_62%] scale-125',
  },
  Broccoli: {
    src: '/src/assets/images/veg_nilgiris_broccoli_1797351492074.jpg',
    alt: 'Fresh deep-green highland broccoli florets',
    imgClass: 'object-[46%_68%] scale-125',
  },
  Carrot: {
    src: '/src/assets/images/veg_nilgiris_carrot_1797351492772.jpg',
    alt: 'Fresh vibrant orange Ooty carrots with green tops',
    imgClass: 'object-[34%_56%] scale-125',
  },
  Beans: {
    src: '/src/assets/images/veg_closeup_beans_1797430602228.jpg',
    alt: 'Close-up of fresh green French beans pods with morning dew',
    imgClass: 'object-center',
  },
  Beetroot: {
    src: '/src/assets/images/veg_closeup_beetroot_1797430602601.jpg',
    alt: 'Close-up of freshly harvested deep crimson beetroots',
    imgClass: 'object-center',
  },
  'Chow Chow': {
    src: '/src/assets/images/veg_closeup_chow_chow_1797430604453.jpg',
    alt: 'Close-up of fresh pale-green chayote squash (Chow Chow)',
    imgClass: 'object-center',
  },
  Garlic: {
    src: '/src/assets/images/veg_nilgiris_garlic_1797351492012.jpg',
    alt: 'Fresh Nilgiris hill garlic bulbs with papery skins',
    imgClass: 'object-[52%_60%] scale-120',
  },
  Peas: {
    src: '/src/assets/images/veg_closeup_peas_1797430604423.jpg',
    alt: 'Close-up of fresh green pea pods and sweet green peas',
    imgClass: 'object-center',
  },
  Cucumber: {
    src: '/src/assets/images/veg_closeup_cucumber_1797430605209.jpg',
    alt: 'Close-up of fresh crisp green farm cucumbers',
    imgClass: 'object-center',
  },
  Radish: {
    src: '/src/assets/images/veg_closeup_radish_1797430604484.jpg',
    alt: 'Close-up of freshly pulled crisp radishes with leafy green tops',
    imgClass: 'object-center',
  },
};

export const VegetableVisual: React.FC<VegetableVisualProps> = ({
  name,
  className = 'w-full h-36',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const photo = PHOTO_MAP[name];

  if (!imgFailed) {
    return (
      <div className={`${className} relative overflow-hidden bg-[#ece9dd]`}>
        <img
          src={photo.src}
          alt={photo.alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`w-full h-full object-cover ${photo.imgClass ?? 'object-center'}`}
        />
      </div>
    );
  }

  return (
    <div
      className={`${className} bg-gradient-to-br from-[#e6efe8] to-[#cfe0d4] flex items-center justify-center p-4`}
    >
      <span className="font-display text-sm font-semibold text-[#123724] text-center">
        {name}
      </span>
    </div>
  );
};
