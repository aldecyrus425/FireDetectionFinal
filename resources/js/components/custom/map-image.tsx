import React from 'react'

interface imageProps {
  src: string;
}

const MapImage = ({src} : imageProps) => {



  return (
    <>
    <img src={src} alt="" className='h-full w-full object-center' />
    </>
  )
}

export default MapImage