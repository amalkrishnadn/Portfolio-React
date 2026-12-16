import { Fragment } from "react";

/**
 * Splits a string or array of lines into masked word spans for GSAP stagger/scrub animations
 * while preserving accessible text for screen readers.
 */
const SplitTextWords = ({
  text,
  lines,
  wordClassName = "split-word",
  accentLastLine = false,
  accentClassName = "",
}) => {
  const lineList = lines ?? [text];

  return (
    <>
      {lineList.map((line, lineIdx) => {
        const words = line.split(" ");
        const isAccentLine = accentLastLine && lineIdx === lineList.length - 1;

        return (
          <Fragment key={lineIdx}>
            <span className={`split-line ${isAccentLine ? accentClassName : ""}`}>
              {words.map((word, wordIdx) => (
                <span key={`${lineIdx}-${wordIdx}`} className="split-word-mask">
                  <span className={wordClassName}>{word}</span>
                  {wordIdx < words.length - 1 ? "\u00A0" : ""}
                </span>
              ))}
            </span>
            {lineIdx < lineList.length - 1 && <br />}
          </Fragment>
        );
      })}
    </>
  );
};

export default SplitTextWords;
