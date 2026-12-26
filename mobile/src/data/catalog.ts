// Auto-generated from backend/src/catalog.js by npm run sync-catalog — do not edit by hand.
export const FALLBACK_CATALOG = {
  "tools": [
    {
      "id": "add-name-date",
      "title": "Add Name & Date",
      "screenTitle": "Add Name & Date",
      "category": "image",
      "tags": [
        "photo"
      ],
      "preview": "add-name-date.png",
      "color": "#EEF2FF",
      "icon": "badge",
      "description": "Print your name and date on a photo online.",
      "fields": [
        {
          "type": "upload",
          "key": "image",
          "label": "Upload Image:",
          "hint": "JPG, PNG, WEBP, AVIF, HEIC, GIF, TIFF, BMP, ICO, SVG · up to 10MB",
          "multiple": false,
          "accept": "image/*",
          "required": true
        },
        {
          "type": "text",
          "key": "name",
          "label": "Name:",
          "placeholder": "Enter your name",
          "required": true
        },
        {
          "type": "date",
          "key": "date",
          "label": "Date:",
          "placeholder": "dd-mm-yyyy",
          "required": true
        }
      ],
      "action": {
        "label": "Generate Image",
        "endpoint": "/api/tools/add-name-date",
        "downloadLabel": "Download Converted Image"
      },
      "info": {
        "title": "ADD NAME & DATE TO PHOTOS ONLINE",
        "footer": "NITECORE SOLUTIONS"
      }
    },
    {
      "id": "photo-signature-joiner",
      "title": "Photo Signature Joiner",
      "screenTitle": "Photo Signature Joiner",
      "category": "image",
      "tags": [
        "photo"
      ],
      "preview": "photo-signature-joiner.png",
      "color": "#EEF2FF",
      "icon": "layers",
      "description": "Join a candidate photo and signature into one sheet.",
      "fields": [
        {
          "type": "upload",
          "key": "photo",
          "label": "1. Candidate Photo",
          "hint": "JPG, PNG, WEBP, AVIF, HEIC, GIF, TIFF, BMP, ICO, SVG · up to 10MB",
          "multiple": false,
          "accept": "image/*",
          "required": true
        },
        {
          "type": "upload",
          "key": "signature",
          "label": "2. Candidate Signature",
          "hint": "JPG, PNG, WEBP, AVIF, HEIC, GIF, TIFF, BMP, ICO, SVG · up to 10MB",
          "multiple": false,
          "accept": "image/*",
          "required": true
        }
      ],
      "action": {
        "label": "Join Photo & Signature",
        "endpoint": "/api/tools/join-photo-signature",
        "downloadLabel": "Download Joined Image"
      }
    },
    {
      "id": "image-to-pdf",
      "title": "Image to PDF",
      "screenTitle": "Image to PDF Converter",
      "category": "pdf",
      "tags": [
        "pdf"
      ],
      "preview": "image-to-pdf.png",
      "color": "#FEF2F2",
      "icon": "file-text",
      "description": "Convert multiple images into a single PDF.",
      "fields": [
        {
          "type": "upload",
          "key": "images",
          "label": "Selected Images (0)",
          "hint": "No images selected · Tap to add images from gallery",
          "multiple": true,
          "accept": "image/*",
          "required": true
        },
        {
          "type": "chips",
          "key": "pageSize",
          "label": "Page Size:",
          "options": [
            "A4",
            "A5",
            "Letter"
          ],
          "default": "A4",
          "required": false
        },
        {
          "type": "chips",
          "key": "orientation",
          "label": "Orientation:",
          "options": [
            "Portrait",
            "Landscape"
          ],
          "default": "Portrait",
          "required": false
        },
        {
          "type": "number",
          "key": "margin",
          "label": "Margin (mm):",
          "placeholder": "10",
          "default": 10,
          "required": false
        }
      ],
      "action": {
        "label": "Convert to PDF",
        "endpoint": "/api/tools/image-to-pdf",
        "downloadLabel": "Download PDF"
      }
    },
    {
      "id": "age-calculator",
      "title": "Age Calculator",
      "screenTitle": "Age Calculator Tool",
      "category": "utility",
      "tags": [],
      "preview": "age-calculator.png",
      "color": "#ECFDF5",
      "icon": "calendar",
      "description": "Enter your date of birth and today's or a specific reference date to calculate your age in years, months, days, and more.",
      "fields": [
        {
          "type": "date",
          "key": "dob",
          "label": "Your Date of Birth:",
          "placeholder": "YYYY-MM-DD",
          "required": true
        },
        {
          "type": "date",
          "key": "reference",
          "label": "Enter Today's Date or Specific Date:",
          "placeholder": "YYYY-MM-DD",
          "required": false
        }
      ],
      "action": {
        "label": "Calculate Age",
        "endpoint": "/api/tools/age",
        "resultKind": "json"
      }
    },
    {
      "id": "pdf-editor",
      "title": "PDF Editor",
      "screenTitle": "PDF Editor",
      "category": "pdf",
      "tags": [
        "pdf"
      ],
      "color": "#EEF2FF",
      "icon": "pen",
      "description": "Add text, images, shapes, signatures, highlights and annotations to your PDF.",
      "screen": "pdf-editor",
      "fields": [
        {
          "type": "upload",
          "key": "pdf",
          "label": "Select PDF File",
          "hint": "Choose PDF document",
          "accept": "application/pdf",
          "required": true
        }
      ],
      "action": {
        "label": "Save Edited PDF",
        "endpoint": "/api/tools/pdf-editor",
        "downloadLabel": "Download PDF"
      }
    },
    {
      "id": "passport-size-photo",
      "title": "Passport Size Photo",
      "screenTitle": "Make Passport Size Photo",
      "category": "image",
      "tags": [
        "photo"
      ],
      "color": "#F0FDFA",
      "icon": "user",
      "description": "Welcome to Image Tool - Your Reliable Solution for Passport Size Images!",
      "screen": "passport",
      "steps": [
        "Upload",
        "Size",
        "Crop",
        "Background",
        "Cloth",
        "Download"
      ],
      "fields": [
        {
          "type": "upload",
          "key": "image",
          "label": "Select Or Drag & Drop Image Here",
          "hint": "Tap to select an image",
          "multiple": false,
          "accept": "image/*",
          "required": true
        }
      ],
      "action": {
        "label": "Make Photo Sheet",
        "endpoint": "/api/tools/passport-photo",
        "downloadLabel": "Download Photo Sheet"
      }
    },
    {
      "id": "image-to-20kb",
      "title": "Image to 20KB",
      "screenTitle": "Resize Image to 20KB",
      "category": "image",
      "tags": [
        "compression"
      ],
      "color": "#FEF2F2",
      "icon": "compress",
      "fields": [
        {
          "type": "upload",
          "key": "image",
          "label": "Upload an image",
          "hint": "JPG, PNG, WEBP, AVIF, HEIC, GIF, TIFF, BMP, ICO, SVG · up to 10MB",
          "multiple": false,
          "accept": "image/*",
          "required": true
        },
        {
          "type": "chips",
          "key": "format",
          "label": "Format",
          "options": [
            "JPG",
            "PNG",
            "WEBP",
            "GIF",
            "AVIF",
            "TIFF",
            "BMP",
            "ICO",
            "HEIC"
          ],
          "default": "JPG",
          "required": false
        },
        {
          "type": "number",
          "key": "targetKb",
          "label": "Target File Size (KB)",
          "placeholder": "20",
          "default": 20,
          "required": false
        }
      ],
      "action": {
        "label": "Resize Image",
        "endpoint": "/api/tools/image-to-kb",
        "downloadLabel": "Download Resized Image"
      }
    },
    {
      "id": "pdf-to-jpg",
      "title": "PDF to JPG",
      "screenTitle": "PDF to Image Converter",
      "category": "pdf",
      "tags": [
        "pdf"
      ],
      "color": "#FEF2F2",
      "icon": "image",
      "description": "Upload your PDF file, choose the output format, and view or save the converted images!",
      "fields": [
        {
          "type": "upload",
          "key": "pdf",
          "label": "Select PDF File",
          "hint": "Choose file",
          "accept": "application/pdf",
          "required": true
        },
        {
          "type": "chips",
          "key": "format",
          "label": "Output Format",
          "options": [
            "JPG",
            "PNG",
            "WEBP",
            "GIF",
            "AVIF",
            "TIFF",
            "BMP",
            "ICO",
            "HEIC"
          ],
          "default": "PNG",
          "required": false
        }
      ],
      "action": {
        "label": "Convert to Image",
        "endpoint": "/api/tools/pdf-to-image",
        "downloadLabel": "Download Images"
      }
    },
    {
      "id": "compress-pdf",
      "title": "Compress PDF Size",
      "screenTitle": "Compress PDF",
      "category": "pdf",
      "tags": [
        "pdf"
      ],
      "color": "#FFF7ED",
      "icon": "compress",
      "description": "Reduce your PDF file size to target limits exactly under 100KB, 200KB, or 500KB.",
      "fields": [
        {
          "type": "upload",
          "key": "pdf",
          "label": "SELECT PDF DOCUMENT",
          "hint": "Select document from device storage",
          "accept": "application/pdf",
          "required": true
        },
        {
          "type": "chips",
          "key": "targetKb",
          "label": "SELECT TARGET LIMIT",
          "options": [
            "100",
            "200",
            "300",
            "400",
            "500"
          ],
          "default": "200",
          "required": false
        }
      ],
      "action": {
        "label": "Compress PDF",
        "endpoint": "/api/tools/compress-pdf",
        "downloadLabel": "Download PDF"
      }
    },
    {
      "id": "image-resizer",
      "title": "Image Resizer",
      "screenTitle": "Resize Image Online",
      "category": "image",
      "tags": [
        "resize"
      ],
      "color": "#EEF2FF",
      "icon": "maximize",
      "fields": [
        {
          "type": "upload",
          "key": "image",
          "label": "Upload Image:",
          "hint": "JPG, PNG, WEBP, AVIF, HEIC, GIF, TIFF, BMP, ICO, SVG · up to 10MB",
          "multiple": false,
          "accept": "image/*",
          "required": true
        },
        {
          "type": "number",
          "key": "width",
          "label": "Width",
          "placeholder": "e.g. 300",
          "required": true
        },
        {
          "type": "number",
          "key": "height",
          "label": "Height",
          "placeholder": "e.g. 200",
          "required": true
        },
        {
          "type": "chips",
          "key": "unit",
          "label": "Unit",
          "options": [
            "Pixels",
            "Inches",
            "Cm",
            "Mm"
          ],
          "default": "Pixels",
          "required": false
        },
        {
          "type": "chips",
          "key": "format",
          "label": "Format",
          "options": [
            "JPG",
            "PNG",
            "WEBP",
            "GIF",
            "AVIF",
            "TIFF",
            "BMP",
            "ICO",
            "HEIC"
          ],
          "default": "JPG",
          "required": false
        },
        {
          "type": "number",
          "key": "targetKb",
          "label": "Target Size (KB) (optional)",
          "placeholder": "e.g. 100",
          "required": false
        }
      ],
      "action": {
        "label": "Resize Image",
        "endpoint": "/api/tools/resize-image",
        "downloadLabel": "Download Resized Image"
      }
    },
    {
      "id": "change-image-format",
      "title": "Change Image Format",
      "screenTitle": "Image File Converter",
      "category": "image",
      "tags": [
        "format"
      ],
      "color": "#F5F3FF",
      "icon": "refresh",
      "description": "Convert your image files between JPG, PNG, WEBP, GIF, AVIF, TIFF, BMP, ICO and HEIC/HEIF (HEIC input supported; HEIC output uses AVIF).",
      "fields": [
        {
          "type": "upload",
          "key": "image",
          "label": "Select Image File",
          "hint": "JPG, PNG, WEBP, AVIF, HEIC, GIF, TIFF, BMP, ICO, SVG · up to 10MB",
          "multiple": false,
          "accept": "image/*",
          "required": true
        },
        {
          "type": "chips",
          "key": "format",
          "label": "Target Format",
          "options": [
            "JPG",
            "PNG",
            "WEBP",
            "GIF",
            "AVIF",
            "TIFF",
            "BMP",
            "ICO",
            "HEIC"
          ],
          "default": "PNG",
          "required": false
        }
      ],
      "action": {
        "label": "Convert Image",
        "endpoint": "/api/tools/convert-image",
        "downloadLabel": "Download Converted Image"
      }
    },
    {
      "id": "signature-resizer",
      "title": "Signature Resizer",
      "screenTitle": "Resize Signature 140*60px (15kb,30kb,50kb)",
      "category": "image",
      "tags": [
        "signature",
        "resize"
      ],
      "color": "#F0F9FF",
      "icon": "pen",
      "accent": "Resize Signature 140*60px (15kb,30kb,50kb) · Steps: Upload > Edit > Download",
      "fields": [
        {
          "type": "number",
          "key": "width",
          "label": "Width (px)",
          "placeholder": "140",
          "default": 140,
          "required": false
        },
        {
          "type": "number",
          "key": "height",
          "label": "Height (px)",
          "placeholder": "60",
          "default": 60,
          "required": false
        },
        {
          "type": "number",
          "key": "dpi",
          "label": "DPI",
          "placeholder": "200",
          "default": 200,
          "required": false
        },
        {
          "type": "chips",
          "key": "unit",
          "label": "Unit",
          "options": [
            "Pixels",
            "Inches",
            "Cm",
            "Mm"
          ],
          "default": "Pixels",
          "required": false
        },
        {
          "type": "chips",
          "key": "targetKb",
          "label": "File Size Target",
          "options": [
            "15 KB",
            "30 KB",
            "50 KB",
            "Custom"
          ],
          "default": "15 KB",
          "required": false
        },
        {
          "type": "chips",
          "key": "format",
          "label": "Format",
          "options": [
            "JPG",
            "PNG",
            "WEBP",
            "GIF",
            "AVIF",
            "TIFF",
            "BMP",
            "ICO",
            "HEIC"
          ],
          "default": "JPG",
          "required": false
        },
        {
          "type": "upload",
          "key": "image",
          "label": "Upload Signature Image",
          "hint": "JPG, PNG, WEBP, AVIF, HEIC, GIF, TIFF, BMP, ICO, SVG · up to 10MB",
          "multiple": false,
          "accept": "image/*",
          "required": true
        },
        {
          "type": "text",
          "key": "filename",
          "label": "Filename",
          "placeholder": "Enter name",
          "required": false
        }
      ],
      "action": {
        "label": "Resize Signature",
        "endpoint": "/api/tools/resize-signature",
        "downloadLabel": "Download Resized Image"
      }
    },
    {
      "id": "remove-background",
      "title": "Remove Background",
      "screenTitle": "Remove Background",
      "category": "image",
      "tags": [
        "photo"
      ],
      "color": "#F8FAFC",
      "icon": "scissors",
      "fields": [
        {
          "type": "upload",
          "key": "image",
          "label": "Upload Image",
          "hint": "JPG, PNG, WEBP, AVIF, HEIC, GIF, TIFF, BMP, ICO, SVG · up to 10MB",
          "multiple": false,
          "accept": "image/*",
          "required": true
        }
      ],
      "action": {
        "label": "Remove Background",
        "endpoint": "/api/tools/remove-background",
        "downloadLabel": "Download PNG"
      }
    },
    {
      "id": "mb-to-kb",
      "title": "MB to KB",
      "screenTitle": "Resize Image Online",
      "category": "image",
      "tags": [
        "compression"
      ],
      "color": "#F0FDF4",
      "icon": "compress",
      "fields": [
        {
          "type": "upload",
          "key": "image",
          "label": "Upload Image:",
          "hint": "JPG, PNG, WEBP, AVIF, HEIC, GIF, TIFF, BMP, ICO, SVG · up to 10MB",
          "multiple": false,
          "accept": "image/*",
          "required": true
        },
        {
          "type": "number",
          "key": "width",
          "label": "Width",
          "placeholder": "e.g. 300",
          "required": true
        },
        {
          "type": "number",
          "key": "height",
          "label": "Height",
          "placeholder": "e.g. 200",
          "required": true
        },
        {
          "type": "chips",
          "key": "unit",
          "label": "Unit",
          "options": [
            "Pixels",
            "Centimeters",
            "Millimeters",
            "Inches"
          ],
          "default": "Pixels",
          "required": false
        },
        {
          "type": "chips",
          "key": "format",
          "label": "Format",
          "options": [
            "JPG",
            "PNG",
            "WEBP",
            "GIF",
            "AVIF",
            "TIFF",
            "BMP",
            "ICO",
            "HEIC"
          ],
          "default": "JPG",
          "required": false
        },
        {
          "type": "number",
          "key": "targetKb",
          "label": "Target Size (KB) (optional)",
          "placeholder": "e.g. 100",
          "required": false
        }
      ],
      "action": {
        "label": "Resize Image",
        "endpoint": "/api/tools/resize-image",
        "downloadLabel": "Download Resized Image"
      }
    },
    {
      "id": "jpg-converter",
      "title": "JPG Converter",
      "screenTitle": "Image to jpg",
      "category": "image",
      "tags": [
        "format"
      ],
      "color": "#FFF7ED",
      "icon": "image",
      "description": "Drag & drop an image here, or click to select",
      "fields": [
        {
          "type": "upload",
          "key": "image",
          "label": "Image to JPG Converter",
          "hint": "Drag & drop an image here, or click to select",
          "multiple": false,
          "accept": "image/*",
          "required": true
        }
      ],
      "action": {
        "label": "Convert to JPG",
        "endpoint": "/api/tools/convert-image",
        "downloadLabel": "Download JPG"
      },
      "fixedFormat": "JPG"
    },
    {
      "id": "poster-editor",
      "title": "Poster Editor",
      "screenTitle": "Poster Editor",
      "category": "image",
      "tags": [
        "design"
      ],
      "color": "#EEF2FF",
      "icon": "layers",
      "screen": "poster",
      "description": "Tap layer to select • Drag to position on canvas",
      "fields": [],
      "action": {
        "label": "Save Poster",
        "endpoint": "/api/tools/poster",
        "downloadLabel": "Download Poster"
      }
    },
    {
      "id": "resume-maker",
      "title": "Resume Maker",
      "screenTitle": "Resume Maker Online",
      "category": "pdf",
      "tags": [
        "form"
      ],
      "color": "#FEF9C3",
      "icon": "file-text",
      "screen": "resume",
      "fields": [],
      "action": {
        "label": "Generate PDF Resume",
        "endpoint": "/api/tools/resume",
        "downloadLabel": "Download PDF"
      }
    },
    {
      "id": "typing-test",
      "title": "Typing Practice Test",
      "screenTitle": "Typing Practice",
      "category": "utility",
      "tags": [],
      "color": "#F0F9FF",
      "icon": "keyboard",
      "screen": "typing",
      "description": "Practice typing on Home, Top, and Bottom rows to build high accuracy and muscle memory.",
      "fields": [],
      "action": {
        "label": "Check Result",
        "endpoint": "/api/tools/typing",
        "resultKind": "json"
      }
    },
    {
      "id": "marriage-bio-data",
      "title": "Marriage Bio Data",
      "screenTitle": "Marriage Bio Data",
      "category": "pdf",
      "tags": [
        "form"
      ],
      "color": "#FCE7F3",
      "icon": "heart",
      "screen": "biodata",
      "description": "Fill the details below and generate PDF",
      "fields": [],
      "action": {
        "label": "Generate Bio Data PDF",
        "endpoint": "/api/tools/biodata",
        "downloadLabel": "Download PDF"
      }
    },
    {
      "id": "online-id-card-maker",
      "title": "Online ID Card Maker",
      "screenTitle": "Online ID Card Maker",
      "category": "pdf",
      "tags": [
        "form"
      ],
      "color": "#FEE2E2",
      "icon": "id-card",
      "screen": "idcard",
      "fields": [],
      "action": {
        "label": "Download ID Card",
        "endpoint": "/api/tools/id-card",
        "downloadLabel": "Download ID Card"
      }
    },
    {
      "id": "nsdl-pan-signature",
      "title": "NSDL PAN Signature Resize",
      "screenTitle": "NSDL PAN Signature Resizer",
      "category": "govt",
      "tags": [
        "form",
        "signature",
        "hindi"
      ],
      "color": "#FFFBEB",
      "icon": "pen",
      "requirement": "✓ 2.0cm x 4.5cm | 200 DPI | 10KB-50KB",
      "description": "Resize signature for Protean (NSDL) PAN Application. Use Black Ink only.",
      "fields": [
        {
          "type": "upload",
          "key": "image",
          "label": "Click to Upload Signature Scan",
          "hint": "JPEG Only (Black Ink Required)",
          "multiple": false,
          "accept": "image/*",
          "required": true
        }
      ],
      "action": {
        "label": "Resize Signature",
        "endpoint": "/api/tools/govt-resizer",
        "downloadLabel": "Download Signature"
      },
      "preset": {
        "width": 20,
        "height": 45,
        "unit": "Mm",
        "dpi": 200,
        "targetKb": 30
      }
    },
    {
      "id": "nsdl-pan-photo",
      "title": "NSDL PAN Photo Resizer",
      "screenTitle": "NSDL PAN Card Photo Resizer",
      "category": "govt",
      "tags": [
        "form",
        "photo",
        "hindi"
      ],
      "color": "#EFF6FF",
      "icon": "user",
      "requirement": "✓ 3.5cm x 2.5cm | 200 DPI | 20KB-50KB",
      "description": "Resize photo for Protean (NSDL) PAN Application. White background is mandatory.",
      "fields": [
        {
          "type": "upload",
          "key": "image",
          "label": "Click to Upload Passport Photo",
          "hint": "JPG/JPEG Only",
          "multiple": false,
          "accept": "image/*",
          "required": true
        }
      ],
      "action": {
        "label": "Resize Photo",
        "endpoint": "/api/tools/govt-resizer",
        "downloadLabel": "Download Photo"
      },
      "preset": {
        "width": 35,
        "height": 25,
        "unit": "Mm",
        "dpi": 200,
        "targetKb": 30
      }
    },
    {
      "id": "rrb-signature",
      "title": "RRB Signature Resizer",
      "screenTitle": "RRB Signature Resizer",
      "category": "govt",
      "tags": [
        "form",
        "signature",
        "hindi"
      ],
      "color": "#FFF7ED",
      "icon": "pen",
      "requirement": "⚠ Requirement: 140 x 60 Pixels (30KB – 50KB)",
      "description": "Fix RRB Group D & ALP Signature Size. Use Black Ink on White Paper.",
      "fields": [
        {
          "type": "upload",
          "key": "image",
          "label": "Click to Upload Signature",
          "hint": "JPG, JPEG Only",
          "multiple": false,
          "accept": "image/*",
          "required": true
        }
      ],
      "action": {
        "label": "Resize Signature",
        "endpoint": "/api/tools/govt-resizer",
        "downloadLabel": "Download Signature"
      },
      "preset": {
        "width": 140,
        "height": 60,
        "unit": "Pixels",
        "dpi": 200,
        "targetKb": 40
      }
    },
    {
      "id": "rrb-photo",
      "title": "RRB Photo Resizer",
      "screenTitle": "RRB Photo Resizer",
      "category": "govt",
      "tags": [
        "form",
        "photo",
        "hindi"
      ],
      "color": "#FFF7ED",
      "icon": "user",
      "requirement": "⚠ Requirement: 320 x 240 Pixels (20KB – 70KB)",
      "description": "Resize your photo for RRB Group D, ALP, & NTPC. White background is mandatory.",
      "fields": [
        {
          "type": "upload",
          "key": "image",
          "label": "Click to Upload Photo",
          "hint": "JPG, JPEG Only",
          "multiple": false,
          "accept": "image/*",
          "required": true
        }
      ],
      "action": {
        "label": "Resize Photo",
        "endpoint": "/api/tools/govt-resizer",
        "downloadLabel": "Download Photo"
      },
      "preset": {
        "width": 320,
        "height": 240,
        "unit": "Pixels",
        "dpi": 200,
        "targetKb": 40
      }
    },
    {
      "id": "upsc-photo",
      "title": "UPSC Photo Resizer",
      "screenTitle": "UPSC IAS Photo Resizer",
      "category": "govt",
      "tags": [
        "form",
        "photo",
        "hindi"
      ],
      "color": "#F0FDFA",
      "icon": "user",
      "requirement": "Strict 75% Face Coverage Guide (20KB – 200KB)",
      "fields": [
        {
          "type": "upload",
          "key": "image",
          "label": "Click to Upload UPSC Photo",
          "hint": "JPG, JPEG Only (White Background)",
          "multiple": false,
          "accept": "image/*",
          "required": true
        }
      ],
      "action": {
        "label": "Resize Photo",
        "endpoint": "/api/tools/govt-resizer",
        "downloadLabel": "Download Photo"
      },
      "preset": {
        "width": 413,
        "height": 531,
        "unit": "Pixels",
        "dpi": 300,
        "targetKb": 100
      }
    },
    {
      "id": "ssc-signature",
      "title": "SSC Signature Resizer",
      "screenTitle": "Resize Signature to 10KB, 20KB for SSC, UPSC and Govt Exams",
      "category": "govt",
      "tags": [
        "form",
        "signature",
        "hindi"
      ],
      "color": "#F8FAFC",
      "icon": "pen",
      "description": "Free tool to resize Scanned Signature for online application forms. Reduce file size to 10KB or 20KB instantly.",
      "fields": [
        {
          "type": "upload",
          "key": "image",
          "label": "Click to Upload Signature",
          "hint": "JPG, PNG, JPEG Only",
          "multiple": false,
          "accept": "image/*",
          "required": true
        },
        {
          "type": "chips",
          "key": "targetKb",
          "label": "File Size Target",
          "options": [
            "10 KB",
            "20 KB"
          ],
          "default": "20 KB",
          "required": false
        }
      ],
      "action": {
        "label": "Resize Signature",
        "endpoint": "/api/tools/govt-resizer",
        "downloadLabel": "Download Signature"
      },
      "preset": {
        "width": 140,
        "height": 60,
        "unit": "Pixels",
        "dpi": 200,
        "targetKb": 20
      }
    }
  ],
  "categories": [
    {
      "id": "all",
      "label": "All Tools",
      "icon": "sparkles"
    },
    {
      "id": "image",
      "label": "Image",
      "icon": "image"
    },
    {
      "id": "pdf",
      "label": "PDF",
      "icon": "file"
    },
    {
      "id": "govt",
      "label": "Govt Forms",
      "icon": "award"
    },
    {
      "id": "utility",
      "label": "Utility",
      "icon": "settings"
    }
  ],
  "quickFilters": [
    {
      "id": "Photo & Sign",
      "label": "Photo & Sign"
    },
    {
      "id": "PDF & Docs",
      "label": "PDF & Docs"
    },
    {
      "id": "Resize & Compress",
      "label": "Resize & Compress"
    }
  ],
  "typingLessons": [
    {
      "no": 1,
      "title": "Home Row Practice",
      "level": "Easy",
      "text": "asdfghjkl; asdfghjkl; fj fj fj dk dk dk sl sl sl"
    },
    {
      "no": 2,
      "title": "Top Row Keys",
      "level": "Easy",
      "text": "qwertyuiop qwertyuiop re re re ti ti ti yo yo yo"
    },
    {
      "no": 3,
      "title": "Bottom Row Keys",
      "level": "Easy",
      "text": "zxcvbnm zxcvbnm nm nm nm bv bv bv cx cx cx"
    },
    {
      "no": 4,
      "title": "All Rows Combined",
      "level": "Easy",
      "text": "the quick brown fox jumps over the lazy dog"
    },
    {
      "no": 5,
      "title": "Shift Keys & Capitals",
      "level": "Easy",
      "text": "The Quick Brown Fox Jumps Over The Lazy Dog"
    },
    {
      "no": 6,
      "title": "Short Simple Words",
      "level": "Medium",
      "text": "cat dog sun run fun pen book desk chair table"
    },
    {
      "no": 7,
      "title": "Basic Sentence Building",
      "level": "Medium",
      "text": "I like to read books in the morning."
    },
    {
      "no": 8,
      "title": "Common Bigrams",
      "level": "Medium",
      "text": "th he in er an re on at en nd ti es or te"
    },
    {
      "no": 9,
      "title": "Trigrams Drill",
      "level": "Medium",
      "text": "the and for are but not you all any can had her"
    },
    {
      "no": 10,
      "title": "Numbers & Symbols",
      "level": "Medium",
      "text": "1234567890 !@#$%^&*() 10 20 30 40 50"
    },
    {
      "no": 11,
      "title": "Punctuation Practice",
      "level": "Hard",
      "text": "Hello, world! How are you? I am fine; thank you."
    },
    {
      "no": 12,
      "title": "Speed Building I",
      "level": "Hard",
      "text": "Practice makes a man perfect every single day"
    },
    {
      "no": 13,
      "title": "Speed Building II",
      "level": "Hard",
      "text": "Consistency is the key to success in typing"
    },
    {
      "no": 14,
      "title": "Paragraph Drill",
      "level": "Hard",
      "text": "Typing is a skill that improves with regular practice and patience."
    },
    {
      "no": 15,
      "title": "Final Challenge",
      "level": "Hard",
      "text": "The quick brown fox jumps over the lazy dog while the sun shines brightly."
    }
  ],
  "idCardTemplates": [
    "College",
    "Sch Blue",
    "Sch Green",
    "Inter Blue",
    "Press ID"
  ],
  "bioDataTemplates": [
    "Bio Data 1",
    "Bio Data 2",
    "Bio Data 3",
    "Bio Data 4"
  ],
  "bannerIcons": [
    "Dharma Wheel",
    "Islam",
    "Cross",
    "Ik Onkar",
    "Khanda",
    "Om (ॐ)",
    "Swastika",
    "Kalash",
    "|| Shri ||",
    "Ganesha 1",
    "Ganesha 2",
    "Ganesha 3",
    "Ganesha 4"
  ],
  "resumeDesigns": [
    {
      "id": 1,
      "name": "Classic Yellow",
      "style": "Professional",
      "color": "#FACC15"
    },
    {
      "id": 2,
      "name": "Sidebar Blue",
      "style": "Two-Column",
      "color": "#1E3A8A"
    },
    {
      "id": 3,
      "name": "Elegant Serif",
      "style": "Minimalist",
      "color": "#0F766E"
    },
    {
      "id": 4,
      "name": "Bold Modern",
      "style": "Creative",
      "color": "#0F172A"
    },
    {
      "id": 5,
      "name": "CV Formal",
      "style": "Traditional",
      "color": "#6B7280"
    },
    {
      "id": 6,
      "name": "Executive",
      "style": "Emerald Pro",
      "color": "#059669"
    }
  ]
} as const;
