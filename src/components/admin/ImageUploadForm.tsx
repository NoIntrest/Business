'use client';

import { useRef } from 'react';
import toast from 'react-hot-toast';

interface ImageUploadFormProps {
  itemId: string;
  imageUrl: string | null;
  itemName: string;
  updateAction: (formData: FormData) => Promise<void>;
}

export function ImageUploadForm({ itemId, imageUrl, itemName, updateAction }: ImageUploadFormProps) {
  const formRef = useRef<HTMLFormElement>(null);

  const handleFileChange = () => {
    if (formRef.current) {
      formRef.current.requestSubmit();
      toast.loading('Uploading image...', { id: 'upload' });
    }
  };

  const handleSubmit = async (formData: FormData) => {
    try {
      await updateAction(formData);
      toast.success('Image updated', { id: 'upload' });
    } catch (e) {
      toast.error('Failed to update image', { id: 'upload' });
    }
  };

  return (
    <form ref={formRef} action={handleSubmit} className="flex items-center gap-2">
      <input type="hidden" name="item_id" value={itemId} />
      {imageUrl ? (
        <div className="flex flex-col gap-1 items-start">
          <img src={imageUrl} alt={itemName} className="w-10 h-10 object-cover rounded shadow-sm" />
          <div className="flex gap-1">
            <label className="text-[10px] cursor-pointer bg-blue-50 text-blue-600 px-2 py-1 rounded font-bold hover:bg-blue-100">
              Replace
              <input type="file" name="image" accept="image/*" className="hidden" onChange={handleFileChange} />
            </label>
            <button 
              type="submit" 
              name="action" 
              value="remove" 
              onClick={() => toast.loading('Removing image...', { id: 'upload' })}
              className="text-[10px] bg-red-50 text-red-600 px-2 py-1 rounded font-bold hover:bg-red-100"
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <label className="text-[10px] cursor-pointer bg-gray-100 text-gray-600 px-3 py-1 rounded font-bold hover:bg-gray-200 block text-center">
          Upload
          <input type="file" name="image" accept="image/*" className="hidden" onChange={handleFileChange} />
        </label>
      )}
    </form>
  );
}
