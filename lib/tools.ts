export type Category = 'image' | 'pdf' | 'text' | 'developer' | 'seo';
export type Tool = { slug: string; name: string; category: Category; description: string; keywords: string[] };
export const categories: {slug:Category;name:string;description:string}[] = [
 {slug:'image',name:'Image Tools',description:'Resize, compress and convert images in your browser.'},
 {slug:'pdf',name:'PDF Tools',description:'Merge, split and create PDF documents.'},
 {slug:'text',name:'Text Tools',description:'Clean, count and transform text.'},
 {slug:'developer',name:'Developer Tools',description:'Format and encode development data.'},
 {slug:'seo',name:'SEO Tools',description:'Prepare search previews and crawler directives.'}
];
export const tools: Tool[] = [
 ['image-compressor','Image Compressor','image','Compress images into high-quality WebP while preserving transparency.'],
 ['image-cropper','Image Cropper','image','Crop an image to custom dimensions in your browser.'],
 ['image-rotator','Image Rotator','image','Rotate an image by 90, 180 or 270 degrees.'],
 ['image-resizer','Image Resizer','image','Reduce image file size while keeping original dimensions, or resize dimensions when needed.'],
 ['jpg-to-png','JPG to PNG','image','Convert JPG images to PNG.'],
 ['png-to-webp','PNG to WebP','image','Convert PNG images to WebP.'],
 ['merge-pdf','Merge PDF','pdf','Combine PDF files into one document.'],
 ['split-pdf','Split PDF','pdf','Extract a selection of pages into a PDF.'],
 ['image-to-pdf','Image to PDF','pdf','Create a PDF from JPG or PNG images.'],
 ['word-counter','Word Counter','text','Count words, characters and sentences.'],
 ['case-converter','Case Converter','text','Convert text between letter cases.'],
 ['remove-duplicate-lines','Remove Duplicate Lines','text','Remove repeated lines while preserving order.'],
 ['json-formatter','JSON Formatter','developer','Validate, format or minify JSON.'],
 ['base64-encoder-decoder','Base64 Encoder / Decoder','developer','Encode and decode Unicode text with Base64.'],
 ['css-minifier','CSS Minifier','developer','Remove safe whitespace and CSS comments.'],
 ['meta-tag-preview','Meta Tag Preview','seo','Preview a title and description for search.'],
 ['robots-txt-generator','Robots.txt Generator','seo','Generate basic crawler rules.'],
 ['unit-converter','Unit Converter','text','Convert common length, weight and temperature units.'],
 ['calculator','Calculator','text','Perform basic arithmetic calculations.'],
 ['password-generator','Password Generator','developer','Generate a strong random password in your browser.'],
 ['url-encoder-decoder','URL Encoder / Decoder','developer','Encode or decode URL components safely.'],
 ['color-picker','Color Picker','developer','Choose a color and copy its HEX, RGB and HSL values.'],
 ['html-formatter','HTML Formatter','developer','Format HTML markup with readable indentation.'],
 ['qr-code-generator','QR Code Generator','developer','Create downloadable QR codes from text or URLs.'],
 ['qr-code-scanner','QR Code Scanner','image','Read QR codes from uploaded images.'],
 ['currency-converter','Currency Converter','text','Convert currencies using current reference exchange rates.'],
 ['pdf-compressor','PDF Compressor','pdf','Optimize PDF structure and compare output file size.']
].map(([slug,name,category,description])=>({slug,name,category:category as Category,description,keywords:[name.toLowerCase(),'free online tool']}));
export const getTool = (slug:string) => tools.find(t=>t.slug===slug);
