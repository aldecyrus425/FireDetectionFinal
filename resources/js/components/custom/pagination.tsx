import { start } from 'node:repl';
import React from 'react'

interface paginationProps {
    totalPages: number;
    currentPage: number;
    setPage: (page: number) => void;
}

export const Pagination = ({ totalPages, currentPage, setPage }: paginationProps) => {

    const pagesToShow = 5;

    const startPage = Math.max(1, currentPage - Math.floor(pagesToShow / 2)); // ✅ Fix calculation
    const endPage = Math.min(totalPages, startPage + pagesToShow - 1);

    const visiblePages = Array.from(
        { length: endPage - startPage + 1 },
        (_, i) => startPage + i
    );

    return (
        <ul className='h-full inline-flex -space-x-px text-sm'>
            {currentPage === 1 ? <></> : (
                <li key="prev" className={`${currentPage === 1 ? "cursor-not-allowed" : "cursor-pointer"}`} onClick={() => currentPage > 1 && setPage(currentPage - 1)}>
                    <a className='flex items-center justify-center px-3 h-full ms-0 leading-tight text-gray-400 hover:text-gray-700 rounded-s-lg'>Previous</a>
                </li>
            )}

            {startPage > 1 && (
                <>
                    <li onClick={() => setPage(1)}>
                        <a href='#' className='flex items-center justify-center px-3 h-full ms-0 leading-tight text-gray-400 hover:text-gray-700 cursor-pointer'>1</a>
                    </li>
                    {startPage > 2 && (
                        <span className='flex items-center justify-center px-3 h-full ms-0 leading-tight text-gray-400  rounded-s-lg cursor-not-allowed'>...</span>
                    )}
                </>
            )}

            {
                visiblePages.map((page) => (
                    <li key={`page-${page}`} className={`${currentPage === page ? "cursor-not-allowed" : "cursor-pointer"}`} onClick={() => setPage(page)}>
                        <a className='flex items-center justify-center px-3 h-full ms-0 leading-tight text-gray-400 hover:text-gray-700 rounded-s-lg'>{page}</a>
                    </li>
                ))
            }
            {
                endPage < totalPages - 1 && (
                    <>
                        {endPage < totalPages - 1 && (
                            <span>...</span>
                        )}
                        <li onClick={() => setPage(totalPages)}>
                            <a href='#' className='flex items-center justify-center px-3 h-full ms-0 leading-tight text-gray-400 hover:text-gray-700 rounded-e-lg cursor-pointer'>{totalPages}</a>
                        </li>
                    </>
                )
            }
            {/* 
            <li>
                <a href='#' className='flex items-center justify-center px-3 h-full ms-0 leading-tight hover:text-black cursor-pointer'>2</a>
            </li>
            <li>
                <a href='#' className='flex items-center justify-center px-3 h-full ms-0 leading-tight text-gray-400 hover:text-gray-700 cursor-pointer'>3</a>
            </li> */}
            {currentPage === totalPages ? <></> : (
                <li className={`${currentPage === totalPages || totalPages < 2 ? "cursor-not-allowed" : "cursor-pointer"}`} onClick={() => currentPage < totalPages && setPage(currentPage + 1)}>
                    <a className='flex items-center justify-center px-3 h-full ms-0 leading-tight text-gray-400 hover:text-gray-700 rounded-s-lg'>Next</a>
                </li>
            )}
        </ul>
    )
}
