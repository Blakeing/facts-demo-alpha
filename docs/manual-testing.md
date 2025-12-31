# Testing Guide

This guide will help you test the Contract Editor application.

## Quick Start

### 1. Start the Development Servers

```bash
pnpm dev
```

This will start:
- **Vite dev server** (frontend) - usually at `http://localhost:5173`
- **JSON Server** (mock API) - at `http://localhost:3001`

### 2. Access the Application

Open your browser and navigate to:
- **Home page**: `http://localhost:5173/`
- **Contract Editor**: `http://localhost:5173/contracts/1`

## Testing Scenarios

### ✅ Basic Functionality Tests

#### 1. **Loading & Display**
- [ ] Navigate to `/contracts/1`
- [ ] Verify loading skeleton appears briefly
- [ ] Verify contract data loads and displays correctly
- [ ] Check that all tabs are visible (Parties, Services, Payments, Review)

#### 2. **Parties Tab**
- [ ] Verify buyer, decedent, and next of kin sections are displayed
- [ ] Edit a field (e.g., buyer name)
- [ ] Verify "Unsaved Changes" chip appears in header
- [ ] Verify field updates correctly
- [ ] Try leaving a required field empty and blur → should show validation error
- [ ] Try invalid email format → should show validation error

#### 3. **Services Tab**
- [ ] Click "Add Service" button
- [ ] Verify new service line item appears
- [ ] Edit description, quantity, and unit price
- [ ] Verify total calculates automatically (quantity × unitPrice)
- [ ] Verify grand total updates
- [ ] Remove a service (should keep at least 1)
- [ ] Try leaving description empty → should show validation error
- [ ] Try quantity < 1 → should show validation error

#### 4. **Payments Tab**
- [ ] Click "Add Payment" button
- [ ] Verify new payment item appears
- [ ] Edit due date, amount, and status
- [ ] Verify totals update (Total, Pending, Paid, Overdue)
- [ ] Change payment status and verify totals recalculate
- [ ] Remove a payment (should keep at least 1)
- [ ] Try invalid date format → should show validation error
- [ ] Try negative amount → should show validation error

#### 5. **Review Tab**
- [ ] Navigate to Review tab
- [ ] Verify contract summary displays
- [ ] If there are validation errors, verify warning message appears
- [ ] If all valid, verify success message appears

### ✅ Validation Tests

#### 6. **Field Validation**
- [ ] Edit a field and blur → validation should run
- [ ] Switch tabs → validation should run for that tab
- [ ] Check that invalid tabs show red badge (!) indicator
- [ ] Verify error messages appear under invalid fields

#### 7. **Save Validation**
- [ ] Make some edits (mark as dirty)
- [ ] Leave some required fields empty
- [ ] Click "Save Contract"
- [ ] Verify save is prevented if validation fails
- [ ] Verify error messages are displayed
- [ ] Fix all errors
- [ ] Click "Save Contract" again
- [ ] Verify save succeeds

### ✅ State Management Tests

#### 8. **Dirty State Tracking**
- [ ] Make any edit → verify "Unsaved Changes" appears
- [ ] Click "Discard Changes"
- [ ] Verify changes are reverted
- [ ] Verify "Unsaved Changes" disappears
- [ ] Make edits again
- [ ] Save successfully
- [ ] Verify "Unsaved Changes" disappears after save

#### 9. **Route Guard**
- [ ] Make some edits (mark as dirty)
- [ ] Try to navigate away (click browser back, or go to home)
- [ ] Verify confirmation dialog appears
- [ ] Click "Cancel" → should stay on page
- [ ] Try again and click "OK" → should navigate away
- [ ] Return and save changes
- [ ] Try navigating away → should navigate without prompt

### ✅ Save & Persistence Tests

#### 10. **Save Functionality**
- [ ] Make valid edits across multiple tabs
- [ ] Click "Save Contract"
- [ ] Verify loading state (button shows spinner)
- [ ] Verify save completes successfully
- [ ] Refresh the page
- [ ] Verify saved changes persist

#### 11. **API Integration**
- [ ] Open browser DevTools → Network tab
- [ ] Make changes and save
- [ ] Verify `PUT /contracts/1` request is made
- [ ] Verify request payload contains your changes
- [ ] Check `db.json` file → should be updated with your changes

### ✅ Error Handling Tests

#### 12. **Error Scenarios**
- [ ] Stop the JSON server (`Ctrl+C` in terminal)
- [ ] Try to load contract → should show error message
- [ ] Try to save → should show error message
- [ ] Restart JSON server
- [ ] Verify you can load and save again

### ✅ UI/UX Tests

#### 13. **Tab Navigation**
- [ ] Click between tabs
- [ ] Verify active tab highlights correctly
- [ ] Verify tab content switches correctly
- [ ] Verify validation runs when switching tabs
- [ ] Check that invalid tabs show badge indicators

#### 14. **Responsive Design**
- [ ] Resize browser window
- [ ] Verify layout adapts on mobile/tablet sizes
- [ ] Verify forms remain usable on smaller screens

## Manual Testing Checklist

### Critical Path
1. ✅ Load contract
2. ✅ Edit parties information
3. ✅ Add/edit services
4. ✅ Add/edit payments
5. ✅ Validate all sections
6. ✅ Save contract
7. ✅ Verify persistence
8. ✅ Test route guard

### Edge Cases
- [ ] Empty form fields
- [ ] Invalid data formats
- [ ] Network errors
- [ ] Multiple rapid edits
- [ ] Adding/removing array items
- [ ] Very long text inputs

## Browser DevTools Tips

### Vue DevTools
- Install Vue DevTools browser extension
- Inspect component state
- Check XState machine state
- View Vue Query cache

### Network Tab
- Monitor API requests
- Check request/response payloads
- Verify caching behavior

### Console
- Check for any errors or warnings
- XState machine logs
- Vue Query logs

## Testing the API Directly

You can also test the API directly using curl or a REST client:

```bash
# Get contract
curl http://localhost:3001/contracts/1

# Update contract (example)
curl -X PUT http://localhost:3001/contracts/1 \
  -H "Content-Type: application/json" \
  -d @db.json
```

## Troubleshooting

### Server won't start
- Check if ports 5173 and 3001 are available
- Kill any processes using those ports
- Restart the dev server

### Data not persisting
- Check `db.json` file exists
- Verify JSON Server is running
- Check browser console for errors

### Validation not working
- Check browser console for errors
- Verify Zod schemas are correct
- Check that validation events are firing

## Next Steps

Once manual testing is complete, consider:
- Adding unit tests (Vitest)
- Adding component tests (Vue Test Utils)
- Adding E2E tests (Playwright/Cypress)
- Adding integration tests for the API
