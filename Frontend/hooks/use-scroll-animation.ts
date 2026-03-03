import { useEffect, useRef, useState } from 'react';

/**
 * Custom hook for scroll-triggered animations
 * Returns whether the element is in viewport
 */
export function useScrollAnimation(options = {}) {
    const elementRef = useRef<HTMLElement | null>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    if (options.once !== false) {
                        observer.disconnect();
                    }
                } else if (options.once === false) {
                    setIsVisible(false);
                }
            },
            {
                threshold: options.threshold || 0.1,
                rootMargin: options.rootMargin || '0px',
            }
        );

        const currentElement = elementRef.current;
        if (currentElement) {
            observer.observe(currentElement);
        }

        return () => {
            if (currentElement) {
                observer.unobserve(currentElement);
            }
        };
    }, [options.threshold, options.rootMargin, options.once]);

    return { elementRef, isVisible };
}

/**
 * Custom hook for stagger animation delays
 * Returns delay in milliseconds based on index
 */
export function useStaggerDelay(index: number, baseDelay = 100) {
    return index * baseDelay;
}

/**
 * Custom hook for smooth scroll to element
 */
export function useSmoothScroll() {
    const scrollTo = (elementId: string, offset = 0) => {
        const element = document.getElementById(elementId);
        if (element) {
            const top = element.getBoundingClientRect().top + window.pageYOffset - offset;
            window.scrollTo({
                top,
                behavior: 'smooth',
            });
        }
    };

    return { scrollTo };
}

/**
 * Custom hook for scroll progress
 * Returns scroll progress from 0 to 1
 */
export function useScrollProgress() {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const updateProgress = () => {
            const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrolled = window.pageYOffset;
            const progress = scrollHeight > 0 ? scrolled / scrollHeight : 0;
            setProgress(progress);
        };

        window.addEventListener('scroll', updateProgress);
        updateProgress();

        return () => window.removeEventListener('scroll', updateProgress);
    }, []);

    return progress;
}
