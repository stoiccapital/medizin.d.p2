# Medicine Reminder App

A simple, accessible web application for managing medication plans between doctors and patients. Built with vanilla HTML, CSS, and JavaScript - no frameworks required.

## Features

### Doctor Mode
- Create and edit medication plans
- Add multiple medications with detailed instructions
- Set medication sequences, timing, and duration
- Add warnings and notes
- Export/Import plans as JSON files
- Form validation with error messages

### Patient Mode
- View medication plan in read-only mode
- "Today at a Glance" - see today's scheduled medications
- Step-by-step regimen organized by sequence
- Clear medication instructions and timing
- Important warnings prominently displayed

### Accessibility Features
- WCAG 2.1 compliant design
- Keyboard navigation support
- Screen reader friendly
- High contrast mode support
- Semantic HTML structure
- ARIA labels and roles

## File Structure

```
/
├── index.html              # Main HTML file
├── styles/
│   ├── base.css           # Reset, variables, typography, utilities
│   ├── components.css     # Reusable UI components
│   └── pages.css          # Page-specific layouts
├── scripts/
│   ├── main.js            # App initialization and mode switching
│   ├── schema.js          # Data model and validation
│   ├── storage.js         # localStorage and JSON import/export
│   ├── schedule.js        # Date calculations and medication timing
│   ├── doctorForm.js      # Dynamic form management
│   └── patientView.js     # Read-only display logic
└── README.md
```

## Usage

1. Open `index.html` in a web browser
2. Use the mode toggle to switch between Patient View and Doctor Mode
3. In Doctor Mode:
   - Fill out patient information
   - Add medications with details
   - Set timing and sequences
   - Add warnings
   - Save the plan
   - Export/Import JSON files
4. In Patient Mode:
   - View the complete medication plan
   - Check today's schedule
   - Follow step-by-step instructions

## Data Model

The app uses a structured JSON format for medication plans:

```json
{
  "patient": {
    "fullName": "Jane Doe",
    "dob": "1990-04-12"
  },
  "plan": {
    "title": "H. pylori Eradication (14 days)",
    "startDate": "2025-01-20",
    "durationDays": 14,
    "notes": "Avoid alcohol; take with food unless stated."
  },
  "medications": [
    {
      "id": "amoxicillin",
      "name": "Amoxicillin",
      "dose": "1g",
      "route": "PO",
      "frequency": "BID",
      "timingNotes": "With food",
      "sequence": 1,
      "startOffsetDays": 0,
      "durationDays": 14,
      "extraInstructions": "Complete full course."
    }
  ],
  "warnings": [
    "Report rash or breathing difficulties immediately.",
    "Avoid alcohol during treatment."
  ]
}
```

## Browser Support

- Modern browsers with ES6 module support
- Chrome 61+, Firefox 60+, Safari 10.1+, Edge 16+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Development

The app includes test data for development. When running locally (localhost or 127.0.0.1), sample data will be automatically loaded if no plan exists.

## License

This project is open source and available under the MIT License.
