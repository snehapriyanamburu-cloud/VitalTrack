'use client';

import { useState, ChangeEvent, useEffect } from 'react';
import Image from 'next/image';
import { Camera } from 'lucide-react';
import { Input } from '../ui/input';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '../ui/carousel';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Card, CardContent } from '../ui/card';

interface ImageUploadProps {
  onImageChange: (file: File | null, previewUrl?: string) => void;
  initialPreview: string | null;
}

export default function ImageUpload({ onImageChange, initialPreview }: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(initialPreview);
  const [isCustom, setIsCustom] = useState(false);

  useEffect(() => {
    // If there's an initial preview and it's not a placeholder, it's a custom image.
    if (initialPreview && !PlaceHolderImages.some(p => p.imageUrl === initialPreview)) {
      setIsCustom(true);
    }
  }, [initialPreview]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const newPreview = URL.createObjectURL(file);
      setPreview(newPreview);
      onImageChange(file, newPreview);
      setIsCustom(true);
    }
  };

  const handlePlaceholderSelect = (url: string) => {
    setPreview(url);
    onImageChange(null, url);
    setIsCustom(false);
  }

  return (
    <div className="space-y-4">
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

        <p className="text-center text-sm text-muted-foreground">Or select a placeholder image</p>

        <Carousel
            opts={{
                align: "start",
                loop: true,
            }}
            className="w-full max-w-xs mx-auto"
        >
            <CarouselContent>
                {PlaceHolderImages.map((image) => (
                    <CarouselItem key={image.id} className="basis-1/3">
                        <div className="p-1">
                            <Card 
                                className={`cursor-pointer ${!isCustom && preview === image.imageUrl ? 'border-primary ring-2 ring-primary' : ''}`}
                                onClick={() => handlePlaceholderSelect(image.imageUrl)}
                            >
                                <CardContent className="flex aspect-square items-center justify-center p-1">
                                    <Image 
                                        src={image.imageUrl} 
                                        alt={image.description}
                                        width={100}
                                        height={100}
                                        className="rounded-md object-cover"
                                    />
                                </CardContent>
                            </Card>
                        </div>
                    </CarouselItem>
                ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
        </Carousel>
    </div>
  );
}
