import { useState, useId } from "react";

function StarIcon({ filled, half, className = "", uid }) {
    const leftId = `half-left-${uid}`;
    const rightId = `half-right-${uid}`;
    return (
        <svg
            viewBox="0 0 24 24"
            className={`w-6 h-6 ${className}`}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            {half ? (
                <>
                    <defs>
                        <clipPath id={leftId}>
                            <rect x="0" y="0" width="12" height="24" />
                        </clipPath>
                        <clipPath id={rightId}>
                            <rect x="12" y="0" width="12" height="24" />
                        </clipPath>
                    </defs>
                    <path
                        clipPath={`url(#${leftId})`}
                        d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                        fill="#22c55e"
                    />
                    <path
                        clipPath={`url(#${rightId})`}
                        d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                        fill="#3f3f46"
                    />
                    <path
                        d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                        stroke="#22c55e"
                        strokeWidth="0.5"
                        fill="none"
                    />
                </>
            ) : (
                <path
                    d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                    fill={filled ? "#22c55e" : "#3f3f46"}
                    stroke={filled ? "#22c55e" : "#52525b"}
                    strokeWidth="0.5"
                />
            )}
        </svg>
    );
}

function StarRating({ rating = null, onChange, readOnly = false, size = "md" }) {
    const componentId = useId();
    const [hoverValue, setHoverValue] = useState(null);

    const displayValue = hoverValue ?? rating;

    const sizeClass = size === "sm" ? "w-4 h-4" : size === "lg" ? "w-8 h-8" : "w-6 h-6";

    function getStarState(starIndex) {
        if (displayValue === null) return { filled: false, half: false };
        const starNumber = starIndex + 1;
        if (displayValue >= starNumber) return { filled: true, half: false };
        if (displayValue >= starNumber - 0.5) return { filled: false, half: true };
        return { filled: false, half: false };
    }

    function handleClick(starIndex, isLeftHalf) {
        if (readOnly) return;
        const newRating = isLeftHalf ? starIndex + 0.5 : starIndex + 1;
        if (newRating === rating) {
            onChange?.(null);
        } else {
            onChange?.(newRating);
        }
    }

    function handleMouseMove(e, starIndex) {
        if (readOnly) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const isLeftHalf = x < rect.width / 2;
        setHoverValue(isLeftHalf ? starIndex + 0.5 : starIndex + 1);
    }

    function handleKeyDown(e, starIndex) {
        if (readOnly) return;
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleClick(starIndex, false);
        } else if (e.key === "ArrowRight" && starIndex < 4) {
            e.preventDefault();
            e.currentTarget.nextElementSibling?.focus();
        } else if (e.key === "ArrowLeft" && starIndex > 0) {
            e.preventDefault();
            e.currentTarget.previousElementSibling?.focus();
        }
    }

    return (
        <div
            className="flex items-center gap-0.5"
            onMouseLeave={() => !readOnly && setHoverValue(null)}
            role={readOnly ? "img" : "radiogroup"}
            aria-label={rating ? `Rating: ${rating} out of 5` : "No rating"}
        >
            {[0, 1, 2, 3, 4].map((starIndex) => {
                const { filled, half } = getStarState(starIndex);
                return (
                    <div
                        key={starIndex}
                        className={`
                            ${readOnly ? "" : "cursor-pointer"}
                            ${sizeClass}
                            relative
                        `}
                        onClick={(e) => {
                            if (readOnly) return;
                            const rect = e.currentTarget.getBoundingClientRect();
                            const x = e.clientX - rect.left;
                            handleClick(starIndex, x < rect.width / 2);
                        }}
                        onMouseMove={(e) => handleMouseMove(e, starIndex)}
                        onKeyDown={(e) => handleKeyDown(e, starIndex)}
                        tabIndex={readOnly ? -1 : 0}
                        role={readOnly ? undefined : "radio"}
                        aria-checked={rating === starIndex + 1}
                        aria-label={`${starIndex + 1} star${starIndex > 0 ? "s" : ""}`}
                    >
                        <StarIcon
                            filled={filled}
                            half={half}
                            className={sizeClass}
                            uid={`${componentId}-${starIndex}`}
                        />
                    </div>
                );
            })}
            {!readOnly && rating !== null && (
                <span className="ml-2 text-sm text-zinc-400">
                    {rating}
                </span>
            )}
        </div>
    );
}

export default StarRating;
