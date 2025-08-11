const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.handler = async (event) => {
  try {
    const intentName = event.currentIntent.name;
    console.log('Received from Lex via Lambda:', JSON.stringify(event));

    switch (intentName) {
      case "makeBooking":
        return await makeBooking(event);
      case "CancelBooking":
        return await cancelBooking(event);
      case "rescheduleBooking":
        return await rescheduleBooking(event);
      default:
        return close(event, "Failed", "Sorry, I didn't understand that request.");
    }
  } catch (error) {
    console.error(`Error: ${error.message}`);
    return close(event, "Failed", "An error occurred. Please try again.");
  } finally {
    await prisma.$disconnect();
  }
};

// Validation helpers
function isValidDate(dateStr) {
  try {
    const bookingDate = new Date(dateStr);
    const currentDate = new Date();
    return bookingDate >= currentDate && !isNaN(bookingDate);
  } catch {
    return false;
  }
}

function isValidTime(timeStr) {
  try {
    const [hours, minutes] = timeStr.split(':').map(Number);
    const time = new Date();
    time.setHours(hours, minutes);
    const startTime = new Date();
    startTime.setHours(6, 0); // Courts open at 6 AM
    const endTime = new Date();
    endTime.setHours(23, 0); // Courts close at 11 PM
    return time >= startTime && time <= endTime;
  } catch {
    return false;
  }
}

// Make Booking
async function makeBooking(event) {
  const slots = event.currentIntent.slots;
  const { Sport_name, Full_name, Email, Location, Book_day, Book_time } = slots;

  if (!Sport_name || !Full_name || !Email || !Location || !Book_day || !Book_time) {
    return elicitSlot(event, "Sport_name", "Please provide all booking details.");
  }

  if (!isValidDate(Book_day)) {
    return elicitSlot(event, "Book_day", "Please provide a valid future date.");
  }

  if (!isValidTime(Book_time)) {
    return elicitSlot(event, "Book_time", "Please provide a time between 06:00 and 23:00.");
  }

  // Check availability
  const existingBooking = await prisma.booking.findFirst({
    where: { sport: Sport_name, location: Location, bookDay: new Date(Book_day), bookTime: Book_time }
  });

  if (existingBooking) {
    return close(event, "Failed", `Sorry, ${Sport_name} at ${Location} is already booked for ${Book_day} at ${Book_time}.`);
  }

  // Create booking
  const bookingId = `${Sport_name.toLowerCase()}_${Date.now()}`;
  await prisma.booking.create({
    data: {
      id: bookingId,
      sport: Sport_name,
      fullName: Full_name,
      email: Email,
      location: Location,
      bookDay: new Date(Book_day),
      bookTime: Book_time,
    },
  });

  return close(event, "Fulfilled", `Booking confirmed! ID: ${bookingId} for ${Sport_name} at ${Location} on ${Book_day} at ${Book_time}.`);
}

// Cancel Booking
async function cancelBooking(event) {
  const { Email } = event.currentIntent.slots;

  const booking = await prisma.booking.findFirst({
    where: { email: Email }
  });

  if (!booking) {
    return close(event, "Failed", "No booking found with that email.");
  }

  await prisma.booking.delete({ where: { id: booking.id } });

  return close(event, "Fulfilled", `Booking with ID ${booking.id} has been cancelled.`);
}

// Reschedule Booking
async function rescheduleBooking(event) {
  const { Email, New_day, New_time } = event.currentIntent.slots;

  const booking = await prisma.booking.findFirst({
    where: { email: Email }
  });

  if (!booking) {
    return close(event, "Failed", "No booking found with that email.");
  }

  if (!isValidDate(New_day)) {
    return elicitSlot(event, "New_day", "Please provide a valid future date.");
  }

  if (!isValidTime(New_time)) {
    return elicitSlot(event, "New_time", "Please provide a time between 06:00 and 23:00.");
  }

  // Check if slot is free
  const conflict = await prisma.booking.findFirst({
    where: { sport: booking.sport, location: booking.location, bookDay: new Date(New_day), bookTime: New_time }
  });

  if (conflict) {
    return close(event, "Failed", `Sorry, the slot on ${New_day} at ${New_time} is already taken.`);
  }

  await prisma.booking.update({
    where: { id: booking.id },
    data: { bookDay: new Date(New_day), bookTime: New_time },
  });

  return close(event, "Fulfilled", `Your booking has been rescheduled to ${New_day} at ${New_time}.`);
}

// Dialog actions
function elicitSlot(event, slotName, prompt) {
  return {
    dialogAction: {
      type: "ElicitSlot",
      intentName: event.currentIntent.name,
      slots: event.currentIntent.slots,
      slotToElicit: slotName,
      message: { contentType: "PlainText", content: prompt },
    },
  };
}

function close(event, fulfillmentState, message) {
  return {
    dialogAction: {
      type: "Close",
      fulfillmentState,
      message: { contentType: "PlainText", content: message },
    },
  };
}
