import InputError from '@/components/input-error';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { type BreadcrumbItem } from '@/types';
import { Transition } from '@headlessui/react';
import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler, useRef, useState } from 'react';

import HeadingSmall from '@/components/heading-small';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'react-toastify';
import MapAlert from '@/components/custom/map-alert';
import MapPreview from '@/components/custom/map-preview';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Map settings',
        href: '/settings/map',
    },
];

export default function Map() {

    const [showMapLayout, setMapLayout] = useState(false);

    const { data, setData, errors, post, reset, processing, recentlySuccessful } = useForm<{
        map_image: File | null;
    }>({
        map_image: null,
    });

    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const handlePreview = () => {
        if (data.map_image) {
            setPreviewUrl(URL.createObjectURL(data.map_image));
        }
    };


    const updateImage: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('image.update'), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Image updated Successfully!');
                reset();
            },
            onError: (errors) => {
                const errorMessages = Object.values(errors).flat();
                toast.error(errorMessages[0] || "Failed to change image");
            }
        })

    }


    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Map settings" />

            <SettingsLayout>
                <div className="space-y-6">
                    <HeadingSmall title="Update map layout" description="...." />

                    <form className="space-y-6" onSubmit={updateImage}>
                        
                        <div className="grid gap-2">
                            <Label htmlFor="current_password">Current Map</Label>

                            <Input
                                id="current_password"
                                type="file"
                                accept="image/*"
                                className="mt-1 block w-full"
                                autoComplete="current-password"
                                placeholder="Current password"
                                onChange={(e) => setData('map_image', e.target.files?.[0] ?? null)}
                            />

                            <InputError message="" />
                        </div>



                        <div className="flex items-center gap-4">
                            <Button type='submit' >Save Map</Button>
                            <Button
                                type="button"
                                onClick={() => {
                                    handlePreview();
                                    setMapLayout(true);
                                }}
                                className="bg-green-300 text-slate-800 hover:bg-green-200"
                            >
                                Preview
                            </Button>

                        </div>
                    </form>
                </div>
            </SettingsLayout>

            <MapPreview
                topcoordination={null}
                leftcoordination={null}
                isVisible={showMapLayout}
                src={previewUrl}
                onclose={() => setMapLayout(false)}
                showGrid={false}
                showPin={false}
            />
        </AppLayout>
    );
}
