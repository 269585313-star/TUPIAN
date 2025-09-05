import React, { useState, useCallback } from 'react';
import { editImage } from './services/geminiService';
import type { EditedImageResult } from './types';

const PhotoIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);

const WandIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-1.026.977-2.206.977-3.417a6 6 0 00-12 0c0 1.21.332 2.39.977 3.417m.39-10.458l.092.054a14.019 14.019 0 012.836 5.23m0 0c.164.553.303 1.13.414 1.732m.414-1.732c.262.33.504.678.728 1.04m.728-1.04a2.25 2.25 0 013.182 0m-3.182 0l-.054.09m.054-.09c.262.33.504.678.728 1.04m0 0l.092.054a14.019 14.019 0 002.836-5.23m-2.836 5.23l.054.09m-.054-.09a2.25 2.25 0 00-3.182 0" />
    </svg>
);

const DownloadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

const Spinner = () => (
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-sky-500"></div>
);

interface ImageContainerProps {
    title: string;
    imageSrc: string | null;
}

const styleOptions = [
    { id: 'fashion', name: 'Modern Fashion', description: `Transform this portrait into a sleek, modern editorial masterpiece for a high-end fashion magazine. The lighting must be clean, bright, softbox-style studio lighting with a high-key look, eliminating harsh shadows while preserving natural facial contours. Shadow areas must be very soft and open. Retain perfect, pore-detailed skin texture with a natural, dewy finish. Eyes must be crystal clear and sharply in focus. Apply a modern, slightly brightened color palette with vibrant, true-to-life colors and clean whites. The final image should have the clarity and sharpness of a commercial shot. Keywords: Ultra HD, 8K, editorial photography, tack sharp, hyper-detailed. Negative prompts: NO dramatic shadows, NO moody atmosphere, NO flat lighting, NO noisy image, NO over-saturation, NO plastic skin.` },
    { id: 'cyberpunk', name: 'Cyberpunk Neon', description: `Transform this portrait into a cinematic cyberpunk neon-noir masterpiece. Apply dramatic, vibrant colored lighting from imagined neon signs (electric blue, magenta, cyan) with an intense, high-contrast look. The colored light must clearly illuminate the subject's features. Shadows should be deep but not pure black, revealing environmental details. Skin should show realistic texture with a natural glow from the neon light. Apply a classic cyberpunk color grade: deep blues and purples in shadows, vibrant magentas and cyans in lights, reminiscent of "Blade Runner 2049". Keywords: Ultra HD, 8K, cinematic still, sharp focus, hyper-detailed, neon lighting. Negative prompts: NO underexposed subject, NO crushed blacks, NO flat lighting, NO noisy image, NO overly clean look, NO plastic skin.` },
    { id: 'warm', name: 'Warm Cinematic', description: `Transform this portrait into a warm, sun-drenched cinematic masterpiece. Apply soft, golden hour sunlight with a warm, medium-contrast look. The light should be directional, creating a soft, wrapping "Rembrandt" or loop pattern. Shadows must be soft, luminous, and filled with reflected light, not pure black. Maintain flawless, natural skin texture with a warm, healthy glow. Eyes should be soft and bright with a warm catchlight. Apply a warm, cinematic color grade with enhanced amber and gold tones and soft highlight roll-off. Keywords: Ultra HD, 8K, cinematic still, sharp focus, hyper-detailed, golden hour. Negative prompts: NO cool tones, NO blueish shadows, NO crushed blacks, NO harsh shadows, NO overexposed highlights, NO plastic skin.` },
    { id: 'retro', name: 'Retro Film', description: `Transform this portrait into a timeless masterpiece shot on classic analog film like Kodak Portra. Apply natural, balanced lighting with a soft, filmic contrast. Shadows must be detailed and open with a slight matte quality, never pure black. Highlights should have a gentle, rolled-off quality. Maintain natural skin texture with a subtle, uniform film grain across the image. Apply a film stock color palette with warm greens and rich skin tones. The overall image should have a slightly softer focus than digital. Keywords: Shot on Portra 400, fine grain, filmic, soft contrast, analog photo, nostalgic. Negative prompts: NO digital sharpening, NO HDR look, NO crushed blacks, NO oversaturation, NO plastic skin, NO noisy digital noise, NO overly clean modern look.` },
    { id: 'dramatic', name: 'Dramatic Film', description: `Transform this portrait into a cinematic masterpiece with dramatic, high-contrast lighting. Apply chiaroscuro lighting with a clean look. The main light must be bright and focused, clearly illuminating the subject's key features. Shadows must be deep and rich but not crushed, revealing detail and dimension. Maintain flawless skin texture, sculpted by the light. Eyes must be sharp and bright with a clear catchlight. Apply a cinematic color grade, slightly desaturated with a subtle cool or amber tint, like a modern digital cinema camera. Keywords: Ultra HD, 8K, cinematic still, sharp focus, hyper-detailed, dramatic lighting. Negative prompts: NO underexposed, NO crushed blacks, NO lost details in shadows, NO flat lighting, NO noisy image, NO overexposed highlights, NO plastic skin.` },
];

const ImageContainer: React.FC<ImageContainerProps> = ({ title, imageSrc }) => (
    <div className="bg-slate-800/50 rounded-2xl p-4 flex flex-col gap-3 h-full">
        <h2 className="text-lg font-semibold text-slate-300 tracking-wide text-center">{title}</h2>
        <div className="relative w-full aspect-square bg-slate-900/70 rounded-xl flex items-center justify-center overflow-hidden">
            {imageSrc ? (
                <img src={imageSrc} alt={title} className="object-contain w-full h-full" />
            ) : (
                <div className="flex flex-col items-center gap-2">
                    <PhotoIcon />
                    <span className="text-slate-500 text-sm font-medium">Original image</span>
                </div>
            )}
        </div>
    </div>
);

export default function App() {
    const [originalImage, setOriginalImage] = useState<string | null>(null);
    const [editedImageResult, setEditedImageResult] = useState<EditedImageResult[] | null>(null);
    const [prompt, setPrompt] = useState<string>('');
    const [selectedStyle, setSelectedStyle] = useState<string>('');
    const [numberOfImages, setNumberOfImages] = useState<number>(1);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setOriginalImage(null);
            setEditedImageResult(null);
            setError(null);
            setSelectedStyle('');
            setPrompt('');
            setNumberOfImages(1);
            const reader = new FileReader();
            reader.onloadend = () => {
                setOriginalImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = useCallback(async () => {
        if (!originalImage || !selectedStyle || isLoading) {
            return;
        }

        setIsLoading(true);
        setError(null);
        setEditedImageResult(null);
        
        const selectedStyleObject = styleOptions.find(s => s.id === selectedStyle);
        if (!selectedStyleObject) {
            setError("Invalid style selected.");
            setIsLoading(false);
            return;
        }
    
        let finalPrompt = selectedStyleObject.description;
        if (prompt) {
            finalPrompt += `. Also, apply this specific change: ${prompt}`;
        }

        try {
            const result = await editImage(originalImage, finalPrompt, numberOfImages);
            setEditedImageResult(result);
        } catch (e) {
            const error = e instanceof Error ? e.message : 'An unknown error occurred.';
            setError(error);
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    }, [originalImage, prompt, isLoading, selectedStyle, numberOfImages]);
    
    const isSubmitDisabled = !originalImage || !selectedStyle || isLoading;

    return (
        <main className="bg-slate-900 text-slate-200 min-h-screen font-sans p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="flex flex-col gap-6">
                    <header>
                        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight bg-gradient-to-r from-sky-400 to-indigo-500 text-transparent bg-clip-text">
                            AI Photo Editor
                        </h1>
                        <p className="mt-2 text-slate-400 max-w-2xl">
                            Upload an image, pick a style, and tell the AI what you want to change.
                        </p>
                    </header>

                    <div className="flex flex-col gap-6 p-6 bg-slate-800/50 rounded-2xl border border-slate-700">
                        <div>
                            <label htmlFor="file-upload" className="text-sm font-medium text-slate-300 mb-2 block">1. Upload your image</label>
                            <label htmlFor="file-upload" className="w-full cursor-pointer bg-slate-700 hover:bg-slate-600 text-slate-300 font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center">
                                {originalImage ? "Change Image" : "Select Image"}
                            </label>
                            <input id="file-upload" type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                        </div>

                        <div>
                            <label className="text-sm font-medium text-slate-300 mb-2 block">2. Select a style</label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                {styleOptions.map((style) => (
                                    <button
                                        key={style.id}
                                        onClick={() => setSelectedStyle(style.id)}
                                        disabled={!originalImage}
                                        className={`text-center p-2.5 rounded-lg text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 ${
                                            selectedStyle === style.id
                                                ? 'bg-sky-600 text-white ring-2 ring-sky-400'
                                                : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                                        } ${!originalImage ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    >
                                        {style.name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                             <label className="text-sm font-medium text-slate-300 mb-2 block">3. Number of images</label>
                             <div className="grid grid-cols-4 gap-3">
                                {[1, 2, 3, 4].map((num) => (
                                    <button
                                        key={num}
                                        onClick={() => setNumberOfImages(num)}
                                        disabled={!originalImage || !selectedStyle}
                                        className={`text-center p-2.5 rounded-lg text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 ${
                                            numberOfImages === num
                                                ? 'bg-sky-600 text-white ring-2 ring-sky-400'
                                                : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                                        } ${!originalImage || !selectedStyle ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    >
                                        {num}
                                    </button>
                                ))}
                             </div>
                        </div>
                        
                        <div>
                            <label htmlFor="prompt" className="text-sm font-medium text-slate-300 mb-2 block">4. (Optional) Describe your edit</label>
                            <textarea
                                id="prompt"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="e.g., 'add a cat wearing a party hat', 'make the sky look like a galaxy'..."
                                className="w-full h-24 p-3 bg-slate-700 border border-slate-600 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none transition-shadow duration-200 text-slate-200 placeholder-slate-500 resize-none"
                                disabled={!originalImage || !selectedStyle}
                            />
                        </div>

                        <button
                            onClick={handleSubmit}
                            disabled={isSubmitDisabled}
                            className={`w-full py-3 px-4 rounded-lg font-semibold text-lg transition-all duration-300 flex items-center justify-center gap-2 ${
                                isSubmitDisabled
                                ? 'bg-slate-600 text-slate-400 cursor-not-allowed'
                                : 'bg-sky-600 hover:bg-sky-500 text-white shadow-lg shadow-sky-600/20 transform hover:scale-105'
                            }`}
                        >
                            {isLoading ? (
                                <>
                                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                                    <span>Generating...</span>
                                </>
                            ) : (
                                "✨ Generate"
                            )}
                        </button>
                    </div>
                    {editedImageResult && editedImageResult.some(r => r.text) && (
                         <div className="p-4 bg-slate-800/50 rounded-2xl border border-slate-700">
                            <h3 className="font-semibold text-slate-300 mb-2">AI Notes:</h3>
                             {editedImageResult.map((result, index) => (
                                 result.text && <p key={index} className="text-slate-400 text-sm mb-2"><strong className="text-slate-300">Image {index + 1}:</strong> {result.text}</p>
                             ))}
                         </div>
                    )}
                </div>

                <div className="grid grid-cols-1 gap-6">
                    <ImageContainer title="Original" imageSrc={originalImage} />
                    <div className="bg-slate-800/50 rounded-2xl p-4 flex flex-col gap-3 h-full">
                        <h2 className="text-lg font-semibold text-slate-300 tracking-wide text-center">Edited</h2>
                        <div className="relative w-full aspect-square bg-slate-900/70 rounded-xl flex items-center justify-center overflow-hidden">
                            {isLoading ? (
                                <div className="flex flex-col items-center gap-2 text-sky-400">
                                    <Spinner />
                                    <span className="text-sm">Generating...</span>
                                </div>
                            ) : error ? (
                                <div className="text-center text-red-400 px-4">{error}</div>
                            ) : editedImageResult ? (
                                <div className={`grid ${editedImageResult.length > 1 ? 'grid-cols-2' : 'grid-cols-1'} gap-2 w-full h-full p-2`}>
                                    {editedImageResult.map((result, index) => (
                                        <div key={index} className="relative w-full aspect-square group bg-slate-900 rounded-lg">
                                            {result.image && (
                                                <>
                                                    <img src={result.image} alt={`Edited image ${index + 1}`} className="object-contain w-full h-full rounded-md" />
                                                    <a
                                                        href={result.image}
                                                        download={`edited-${new Date().toISOString()}-${index+1}.png`}
                                                        className="absolute bottom-2 right-2 bg-slate-900/50 hover:bg-sky-600 text-white p-3 rounded-full transition-all duration-200 backdrop-blur-sm transform hover:scale-110 opacity-0 group-hover:opacity-100 focus:opacity-100"
                                                        title="Download Image"
                                                    >
                                                        <DownloadIcon />
                                                    </a>
                                                </>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-2">
                                    <WandIcon />
                                    <span className="text-slate-500 text-sm font-medium text-center px-4">Your edited images will appear here</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}