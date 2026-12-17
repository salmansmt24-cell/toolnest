export type Category = 'image' | 'pdf' | 'text' | 'developer' | 'seo';
export type Tool = {slug:string;name:string;category:Category;description:string;keywords:string[]};
export const categories:{slug:Category;name:string;description:string}[]=[
 {slug:'image',name:'Image & iPhone Photo Tools',description:'Compress, resize, convert iPhone photos and clean image metadata.'},
 {slug:'pdf',name:'PDF Tools',description:'Merge, split, rotate and create PDF documents.'},
 {slug:'text',name:'Text Tools',description:'Clean, count and transform text.'},
 {slug:'developer',name:'Developer Tools',description:'Format and encode development data.'},
 {slug:'seo',name:'SEO Tools',description:'Prepare search previews and crawler directives.'}
];
const entries:[string,string,Category,string,string[]][]=[
 ['image-compressor','Image Compressor','image','Compress images in your browser while controlling quality.',['compress photo','iphone photo size','image compression']],
 ['image-cropper','Image Cropper','image','Crop an image to custom dimensions in your browser.',['crop photo']],
 ['image-rotator','Image Rotator','image','Rotate an image by 90, 180 or 270 degrees.',['rotate photo']],
 ['image-resizer','Image Resizer','image','Reduce image file size or resize to exact custom dimensions.',['iphone wallpaper size','custom image size']],
 ['jpg-to-png','JPG to PNG','image','Convert JPG images to PNG.',['convert jpg']],
 ['png-to-webp','PNG to WebP','image','Convert PNG images to WebP.',['convert png']],
 ['heic-to-jpg','HEIC to JPG','image','Convert iPhone HEIC/HEIF photos to JPG when your browser supports decoding the source format.',['iphone heic converter','heif to jpg','apple photos']],
 ['image-metadata-remover','Photo Metadata Remover','image','Create a clean image copy without embedded EXIF/GPS metadata.',['remove exif','remove gps from photo','iphone privacy']],
 ['merge-pdf','Merge PDF','pdf','Combine PDF files into one document.',['combine pdf']],
 ['split-pdf','Split PDF','pdf','Extract a selection of pages into a PDF.',['extract pdf pages']],
 ['image-to-pdf','Image to PDF','pdf','Create a PDF from JPG or PNG images.',['photo to pdf']],
 ['file-to-pdf','File to PDF Converter','pdf','Convert supported image, PDF, text and code files into one downloadable PDF.',['convert any file to pdf','word to pdf','csv to pdf','html to pdf','image to pdf','file converter']],
 ['pdf-rotate','Rotate PDF Pages','pdf','Rotate every page in a PDF and download the corrected file.',['rotate pdf on iphone']],
 ['pdf-page-organizer','Reorder / Delete PDF Pages','pdf','Reorder PDF pages or remove unwanted pages by choosing the page sequence to keep.',['rearrange pdf pages','delete pdf pages']],
 ['pdf-watermark','PDF Watermark','pdf','Add a text watermark to every page of a PDF.',['stamp pdf','pdf text watermark']],
 ['word-counter','Word Counter','text','Count words, characters and sentences.',['count words']],
 ['case-converter','Case Converter','text','Convert text between letter cases.',['uppercase lowercase']],
 ['remove-duplicate-lines','Remove Duplicate Lines','text','Remove repeated lines while preserving order.',['clean text']],
 ['json-formatter','JSON Formatter','developer','Validate, format or minify JSON.',['format json']],
 ['base64-encoder-decoder','Base64 Encoder / Decoder','developer','Encode and decode Unicode text with Base64.',['base64']],
 ['css-minifier','CSS Minifier','developer','Remove safe whitespace and CSS comments.',['minify css']],
 ['meta-tag-preview','Meta Tag Preview','seo','Preview a title and description for search.',['seo preview']],
 ['robots-txt-generator','Robots.txt Generator','seo','Generate basic crawler rules.',['robots txt']],
 ['schema-markup-generator','Schema Markup Generator','seo','Generate starter JSON-LD structured data for a website, organization or article.',['json ld generator','structured data schema']],
 ['website-tech-analyzer','Website Technology Analyzer','seo','Inspect a public website to identify its CMS, frameworks, visible WordPress plugins, SEO setup, advertising and tracking signals, hosting, CDN and security headers.',['website checker','technology lookup','cms detector','wordpress plugin detector','seo audit','ads checker','website stack']],
 ['unit-converter','Unit Converter','text','Convert common length, weight and temperature units.',['unit conversion']],
 ['calculator','Calculator','text','Perform basic arithmetic calculations.',['calculator']],
 ['password-generator','Password Generator','developer','Generate a strong random password in your browser.',['secure password']],
 ['url-encoder-decoder','URL Encoder / Decoder','developer','Encode or decode URL components safely.',['url encode']],
 ['color-picker','Color Picker','developer','Choose a color and copy its HEX, RGB and HSL values.',['hex color']],
 ['html-formatter','HTML Formatter','developer','Format HTML markup with readable indentation.',['beautify html']],
 ['json-to-csv','JSON to CSV','developer','Convert an array of JSON objects into a downloadable-ready CSV text result.',['convert json csv','json export']],
 ['regex-tester','Regular Expression Tester','developer','Test a JavaScript regular expression and inspect every match.',['regex match tester','regexp debugger']],
 ['qr-code-generator','QR Code Generator','developer','Create downloadable QR codes from text or URLs.',['make qr']],
 ['qr-code-scanner','QR Code Scanner','image','Read QR codes from uploaded images.',['scan qr from photo']],
 ['currency-converter','Currency Converter','text','Convert currencies using current reference exchange rates.',['exchange rate']],
 ['pdf-compressor','PDF Compressor','pdf','Optimize PDF structure and compare output file size.',['reduce pdf size']]
];
export const tools:Tool[]=entries.map(([slug,name,category,description,keywords])=>({slug,name,category,description,keywords:[...keywords,name.toLowerCase(),'free online tool']}));
export const getTool=(slug:string)=>tools.find(t=>t.slug===slug);
