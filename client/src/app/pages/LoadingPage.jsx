import { motion } from "framer-motion";

export default function LoadingPage() {
    return (
        <div className="min-vh-100 d-flex flex-column justify-content-center align-items-center">
            <div className="d-flex" style={{ gap: "0.5rem" }}>
                {[0, 1, 2].map((index) => (
                    <motion.div
                        key={index}
                        className="bg-primary rounded-circle"
                        style={{ width: "16px", height: "16px" }}
                        animate={{ y: [0, -15, 0] }}
                        transition={{
                            duration: 0.6,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: index * 0.15,
                        }}
                    />
                ))}
            </div>

            <motion.p
                className="mt-4 text-primary fw-medium"
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
            >
                Tunggu sebentar, sedang mengambil data...
            </motion.p>
        </div>
    );
}
