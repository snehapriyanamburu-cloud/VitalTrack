'use client';

import { useState, ChangeEvent } from 'react';
import Image from 'next/image';
import { Camera } from 'lucide-react';
import { Input } from '../ui/input';

interface ImageUploadProps {
  onImageChange: (file: File | null, previewUrl?: string) => void;
  initialPreview: string | null;
}

export default function ImageUpload({ onImageChange, initialPreview }: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(initialPreview);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const newPreview = URL.createObjectURL(file);
      setPreview(newPreview);
      onImageChange(file, newPreview);
    }
  };

  return (
    <div className="relative w-32 h-32 mx-auto">
      <label
        htmlFor="image-upload"
        className="cursor-pointer group"
      >
        <div className="w-32 h-32 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50 overflow-hidden">
          {preview ? (
            <Image src={preview} alt="Medication preview" layout="fill" objectFit="cover" />
          ) : (
            <Camera className="w-12 h-12 text-gray-400" />
          )}
        </div>
        <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Camera className="w-10 h-10 text-white" />
        </div>
      </label>
      <Input
        id="image-upload"
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
