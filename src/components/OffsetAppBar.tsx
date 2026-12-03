import AppBar, { type AppBarProps } from '@mui/material/AppBar';
import useScrollTrigger from '@mui/material/useScrollTrigger';
import React, { useLayoutEffect, useRef, useState, type FC, type PropsWithChildren } from 'react';
import ResizeObserver from 'resize-observer-polyfill';

/** The default height of an AppBar. */
const DEFAULT_APP_BAR_HEIGHT = 64;
/** The height of a dense AppBar. */
const DENSE_APP_BAR_HEIGHT = 48;

interface OffsetAppBarProps extends AppBarProps {
    /** Use the dense variant of the AppBar, which has a smaller default height. */
    dense?: boolean;
    /** The elevation to apply when the user has scrolled. Defaults to 1. */
    elevation?: number;
    /** Render a spacer so content is not covered by the AppBar. Disable to let content render underneath it. Defaults to true. */
    offset?: boolean;
    /** Netflix-style bar: transparent at the top, solid blurred dark background when scrolled. */
    solidOnScroll?: boolean;
}

/**
 * AppBar wrapper with a fixed position and a spacer to prevent content from rendering underneath.
 */
const OffsetAppBar: FC<PropsWithChildren<OffsetAppBarProps>> = ({
    children,
    dense = false,
    elevation = 1,
    offset = true,
    solidOnScroll = false,
    sx,
    ...props
}) => {
    const appBarRef = useRef<HTMLHtmlElement>(null);
    const [height, setHeight] = useState(dense ? DENSE_APP_BAR_HEIGHT : DEFAULT_APP_BAR_HEIGHT);

    const scrollTrigger = useScrollTrigger({
        disableHysteresis: true,
        threshold: 0
    });

    useLayoutEffect(() => {
        const el = appBarRef.current;
        if (!el) return;

        // Set initial measured height
        const updateHeight = () => {
            setHeight(Math.ceil(el.getBoundingClientRect().height || 0));
        };

        updateHeight();

        // Use ResizeObserver for dynamic changes
        const observer = new ResizeObserver(entries => {
            // Use requestAnimationFrame to batch DOM writes
            window.requestAnimationFrame(() => {
                for (const entry of entries) {
                    setHeight(Math.ceil(entry.contentRect.height || 0));
                }
            });
        });
        observer.observe(el);
        // Update on window resize as a fallback
        window.addEventListener('resize', updateHeight);

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', updateHeight);
        };
    }, []);

    return (
        <>
            <AppBar
                {...props}
                ref={appBarRef}
                position='fixed'
                color={scrollTrigger ? 'default' : 'transparent'}
                elevation={solidOnScroll || !scrollTrigger ? 0 : elevation}
                sx={solidOnScroll ? {
                    ...sx,
                    backgroundColor: scrollTrigger ? 'rgba(20, 20, 20, 0.95)' : 'transparent',
                    backgroundImage: 'none',
                    transition: 'background-color 0.4s ease',
                    backdropFilter: scrollTrigger ? 'blur(8px)' : 'none'
                } : sx}
            >
                {children}
            </AppBar>
            {/* Spacer to prevent content rendering under the AppBar */}
            {offset && (
                <div
                    aria-hidden='true'
                    style={{
                        height,
                        width: '100%',
                        flexShrink: 0
                    }}
                />
            )}
        </>
    );
};

export default OffsetAppBar;
