import { ChevronLeft, ChevronRight } from 'lucide-react'
import React, { useState } from 'react'
import { Legend } from 'recharts'
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts'

interface SensorData {
    time: string
    lpg_value: number
    co_value: number
    smoke_value: number
}

interface GraphcardProps {
    sensorID: number;
    sensor_name: string;
    isAlert: number;
    data: SensorData[];
}

interface SensorGraphProps {
    sensors: GraphcardProps[];
}


const Graphcard = ({ sensors }: SensorGraphProps) => {

    const [curr, setCurr] = useState(0);

    const prev = () => {
        setCurr((curr) => (curr === 0 ? sensors.length - 1 : curr - 1))
    }

    const next = () => {
        setCurr((curr) => (curr === sensors.length - 1 ? 0 : curr + 1))
    }

    if (!sensors || sensors.length === 0) {
        return <div>No sensor data available.</div>;
    }

    console.log(sensors);


    return (
        <>
            <div className='flex w-full justify-between h-10 border-b-1'>
                <span className='p-2'>Sensors Graph</span>
                <a href='/components' className='p-2 pe-5 text-blue-700 cursor-pointer text-sm font-bold'>View All</a>
            </div>
            <div className="flex relative overflow-hidden min-h-[40vh] sm:min-h-[50vh] lg:min-h-[calc(100%-60px)]">
                {sensors.map((sensor, index) => (
                    <div
                        key={index}
                        className="p-3 pe-15 relative flex-1 overflow-hidden rounded-xl min-w-full transition-transform ease-out duration-500" style={{ transform: `translateX(-${curr * 100}%)` }}
                    >
                        <div className="h-full flex flex-col">
                            <h3 className="text-base mb-2 font-medium text-gray-700 dark:text-white w-full text-center uppercase">
                                {sensor.sensor_name}
                            </h3>
                            <div className="flex-1">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={sensor.data}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="time" className="text-[10px]" />
                                        <YAxis className="text-[12px]" />
                                        <Tooltip />
                                        <Line
                                            type="monotone"
                                            dataKey="lpg_value"
                                            stroke="#EA2264"
                                            strokeWidth={2}
                                            dot={false}
                                            name="LPG"
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="co_value"
                                            stroke="#1A2A80"
                                            strokeWidth={2}
                                            dot={false}
                                            name="CO"
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="smoke_value"
                                            stroke="#6BFF33"
                                            strokeWidth={2}
                                            dot={false}
                                            name="Smoke"
                                        />
                                        <Legend
                                            formatter={(value) => (
                                                <span style={{ fontSize: '12px' }}>{value}</span>
                                            )}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                ))}
                <div className='absolute inset-0 flex items-center justify-between p-4'>
                    <button onClick={prev} className='p-1 rounded-full hover:bg-slate-300'>
                        <ChevronLeft />
                    </button>

                    <button onClick={next} className='p-1 rounded-full hover:bg-slate-300'>
                        <ChevronRight />
                    </button>
                </div>
            </div>
            <div className="flex items-center justify-center gap-2">
                {sensors.map((_, i) => {
                    return (
                        <div
                            key={i}
                            className={`transition-all w-2 h-2 bg-slate-500 rounded-full ${curr === i ? "h-3 w-3" : " opacity-50"
                                }`}
                        ></div>
                    );
                })}
            </div>
        </>
    );
};


export default Graphcard