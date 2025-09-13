import HeadingSmall from '@/components/heading-small';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { error } from 'console';
import React, { FormEventHandler, useEffect } from 'react'
import { toast } from 'react-toastify';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Map settings',
        href: '/settings/message',
    },
];

type smsGatewayForm = {
    smsToken: string;
    mailer: string;
    host: string;
    port: string;
    username: string,
    password: string,
}

export default function Message() {

    const { data, setData, post, processing, reset, errors } = useForm<smsGatewayForm>({
        smsToken: '',
        mailer: '',
        host: '',
        port: '',
        username: '',
        password: ''
    });

    useEffect(() => {
        fetchMailingKeys();
    }, []);

    const fetchMailingKeys = async () => {
        try {
            const res = await fetch(route('fetch-mailing-keys'));
            const data = await res.json();
            setData(data);
        } catch (e) {
            const error = e instanceof Error ? e.message : String(e);
            toast.error(error);
        }
    }

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('submit-mailing'), {
            onSuccess: (response) => {
                toast.success('Mailing configuration update successfully!')
            },
            onError: (e) => {
                const errorMessages = Object.values(e).flat();
                errorMessages.length > 0 ? toast.error(errorMessages[0]) : toast.error('Failed to submit mailing data.')
            },

            onFinish: () => {
                reset();
                fetchMailingKeys();
            }
        })
    }

    const testMailing = async () => {
        console.log('sample mailing');
        try {
            const response = await fetch(route('test-mailing'));

            if (!response.ok) {
                let errorMessage = `Error ${response.status} - ${response.statusText}`;
                try {
                    const data = await response.json();
                    if (data?.message) errorMessage = data.message;
                } catch (_) { }

                throw new Error(errorMessage);
            }

            toast.success("Mail test successful ✅");
        } catch (e) {
            const error = e instanceof Error ? e.message : String(e);
            toast.error(error);
            console.error(e);
        }
    };

    return (
        <>
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title='Mailing Gateway Configuration' />
                <SettingsLayout>
                    <div className="space-y-6">
                        <HeadingSmall title="Mailing Gateway Configuration" description="...." />

                        <form className="space-y-6" onSubmit={submit}>

                            <div className="grid gap-2">
                                <Label htmlFor="sms_token">SMS Gateway Token</Label>

                                <Input

                                    id="sms_token"
                                    type="text"
                                    className="mt-1 block w-full"
                                    placeholder="Token"
                                    value={data.smsToken}
                                    onChange={(e) => setData('smsToken', e.target.value)}
                                    required
                                />
                                <InputError message="" />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="mailer">Mail Mailer</Label>

                                <Input
                                    id="mailer"
                                    type="text"
                                    className="mt-1 block w-full"
                                    placeholder="Mail Mailer"
                                    value={data.mailer}
                                    onChange={(e) => setData('mailer', e.target.value)}
                                    required
                                />
                                <InputError message="" />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="host">Mail Host</Label>

                                <Input
                                    id="host"
                                    type="text"
                                    className="mt-1 block w-full"
                                    placeholder="Mail Host"
                                    value={data.host}
                                    onChange={(e) => setData('host', e.target.value)}
                                    required
                                />
                                <InputError message="" />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="port">Mail Port</Label>

                                <Input
                                    id="port"
                                    type="text"
                                    className="mt-1 block w-full"
                                    placeholder="Mail Port"
                                    value={data.port}
                                    onChange={(e) => setData('port', e.target.value)}
                                    required
                                />
                                <InputError message="" />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="username">Mail Username</Label>

                                <Input
                                    id="username"
                                    type="text"
                                    className="mt-1 block w-full"
                                    placeholder="Mail Username"
                                    value={data.username}
                                    onChange={(e) => setData('username', e.target.value)}
                                    required
                                />
                                <InputError message="" />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="password">Mail Password</Label>

                                <Input
                                    id="password"
                                    type="text"
                                    className="mt-1 block w-full"
                                    placeholder="Mail Password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    required
                                />
                                <InputError message="" />
                            </div>

                            <div className="flex items-center gap-4">
                                <Button type='submit' >Save Token</Button>
                                <Button type='button' className="bg-green-300 text-slate-800 hover:bg-green-200 cursor-pointer">Test SMS</Button>
                                <Button type='button' onClick={testMailing} className="bg-blue-300 text-slate-800 hover:bg-blue-200 cursor-pointer">Test Mailing</Button>
                            </div>
                        </form>
                    </div>
                </SettingsLayout>
            </AppLayout>
        </>
    )
}
