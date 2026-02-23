"use client"

import { useEffect, useRef } from "react"

export function SolarBackground() {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return

        const ctx = canvas.getContext("2d")
        if (!ctx) return

        let animationFrameId: number

        // Handle resizing
        const handleResize = () => {
            canvas.width = window.innerWidth
            canvas.height = window.innerHeight
        }
        window.addEventListener("resize", handleResize)
        handleResize()

        // Stars setup
        const stars = Array.from({ length: 150 }).map(() => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 1.5 + 0.5,
            opacity: Math.random(),
            speed: Math.random() * 0.02 + 0.005
        }))

        // Planets setup
        const orbits = [
            { radius: 100, color: "rgba(250, 204, 21, 0.4)", duration: 20000, size: 6, angle: Math.random() * Math.PI * 2 },
            { radius: 200, color: "rgba(255, 255, 255, 0.2)", duration: 45000, size: 9, angle: Math.random() * Math.PI * 2 },
            { radius: 320, color: "rgba(250, 204, 21, 0.15)", duration: 70000, size: 12, angle: Math.random() * Math.PI * 2 },
            { radius: 450, color: "rgba(255, 255, 255, 0.1)", duration: 120000, size: 7, angle: Math.random() * Math.PI * 2 },
        ]

        const render = (time: number) => {
            ctx.clearRect(0, 0, canvas.width, canvas.height)

            // Draw Starfield
            stars.forEach(star => {
                ctx.fillStyle = `rgba(255, 255, 255, ${Math.abs(Math.sin(time * 0.001 * star.speed + star.opacity * 10))})`
                ctx.beginPath()
                ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
                ctx.fill()
            })

            const centerX = canvas.width / 2
            const centerY = canvas.height / 2

            // Draw Orbits & Planets
            orbits.forEach(orbit => {
                // Orbit circle
                ctx.strokeStyle = "rgba(255, 255, 255, 0.05)"
                ctx.lineWidth = 1
                ctx.beginPath()
                ctx.arc(centerX, centerY, orbit.radius, 0, Math.PI * 2)
                ctx.stroke()

                // Planet position
                const currentAngle = orbit.angle + (time / orbit.duration) * Math.PI * 2
                const px = centerX + Math.cos(currentAngle) * orbit.radius
                const py = centerY + Math.sin(currentAngle) * orbit.radius

                // Planet glow
                const gradient = ctx.createRadialGradient(px, py, 0, px, py, orbit.size * 2)
                gradient.addColorStop(0, orbit.color)
                gradient.addColorStop(1, "transparent")

                ctx.fillStyle = gradient
                ctx.beginPath()
                ctx.arc(px, py, orbit.size * 2, 0, Math.PI * 2)
                ctx.fill()

                ctx.fillStyle = orbit.color
                ctx.beginPath()
                ctx.arc(px, py, orbit.size / 2, 0, Math.PI * 2)
                ctx.fill()
            })

            animationFrameId = requestAnimationFrame(render)
        }

        animationFrameId = requestAnimationFrame(render)

        return () => {
            window.removeEventListener("resize", handleResize)
            cancelAnimationFrame(animationFrameId)
        }
    }, [])

    return (
        <div className="fixed inset-0 z-[-1] overflow-hidden bg-zinc-950">
            <canvas ref={canvasRef} className="absolute inset-0" />

            {/* Sun (Central Symbol) - Kept as CSS for best glow effect */}
            <div className="absolute top-1/2 left-1/2 w-40 h-40 bg-yellow-400/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 animate-pulse pointer-events-none" />

            {/* Atmospheric Nebula - Optimized blur for performance */}
            <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-yellow-400/5 rounded-full blur-[80px] pointer-events-none" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-zinc-900/40 rounded-full blur-[80px] pointer-events-none" />
        </div>
    )
}
