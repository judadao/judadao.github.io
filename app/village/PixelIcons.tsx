// The sprite uses a 16px grid. Animated symbols contain eight adjacent frames.
function icon(name: string, animated = false) {
  return function PixelIcon() {
    return (
      <svg
        className={animated ? 'pixel-icon animated' : 'pixel-icon'}
        viewBox="0 0 16 16"
        aria-hidden="true"
        focusable="false"
        shapeRendering="crispEdges"
      >
        <use href={'/assets/village-icons.svg#' + name} width={animated ? 128 : 16} height="16" />
      </svg>
    );
  };
}

export const Armor = icon('Armor');
export const School = icon('School');
export const Tools = icon('Tools');
export const Mail = icon('Mail');
export const Code = icon('Code');
export const Memory = icon('Memory');
export const Network = icon('Network');

export const Heart = icon('Heart');
export const Mana = icon('Mana');

export const Learning = icon('Learning', true);
export const Coding = icon('Coding', true);
export const Movie = icon('Movie', true);
