// Cat colour styles. Add your own here: fur, patch, shaded far legs and collar.
export const STYLES = {
  mimi:  { name: 'Mimi',  fur: '#FFFCF7', patch: '#F5A04A', shade: '#E9DFD6', collar: '#48B9B0' },
  snow:  { name: 'Snow',  fur: '#FFFFFF', patch: '#FFFFFF', shade: '#E4E4EA', collar: '#E5607A' },
  honey: { name: 'Honey', fur: '#FBC77E', patch: '#E58A34', shade: '#E5AE68', collar: '#4F86C6' },
  smoky: { name: 'Smoky', fur: '#D3D6DD', patch: '#9297A5', shade: '#B9BDC7', collar: '#F2B134' },
  cocoa: { name: 'Cocoa', fur: '#F1DCC0', patch: '#A87350', shade: '#D9C1A3', collar: '#6BAA75' },
  peach: { name: 'Peach', fur: '#FFEAF0', patch: '#F7A1B8', shade: '#EFD3DB', collar: '#8E7CC3' },
};

export const STYLE_KEY = 'mimi.style';
export const savedStyle = () => STYLES[globalThis.localStorage?.getItem(STYLE_KEY)] || STYLES.mimi;

// Swaps the original colours in the artwork for the chosen ones
export function paint(svg, style) {
  const swap = { '#FFFCF7': style.fur, '#F5A04A': style.patch, '#E9DFD6': style.shade, '#48B9B0': style.collar };
  return svg.replace(/#(FFFCF7|F5A04A|E9DFD6|48B9B0)/gi, colour => swap[colour.toUpperCase()]);
}