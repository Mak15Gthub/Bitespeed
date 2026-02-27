import Contact from "../models/Contact";

export const processIdentity = async (
  email?: string,
  phoneNumber?: string
) => {

  // STEP 1: Find matches
  const matchedContacts = await Contact.find({
    $or: [
      email ? { email } : {},
      phoneNumber ? { phoneNumber } : {}
    ]
  });

  // STEP 2: No match → create primary
  if (matchedContacts.length === 0) {
    const newContact = await Contact.create({
      email,
      phoneNumber,
      linkPrecedence: "primary"
    });

    return {
      primaryContatctId: newContact._id,
      emails: email ? [email] : [],
      phoneNumbers: phoneNumber ? [phoneNumber] : [],
      secondaryContactIds: []
    };
  }

  // STEP 3: Get all related contacts
  const allRelated = await Contact.find({
    $or: [
      { _id: { $in: matchedContacts.map(c => c._id) } },
      { linkedId: { $in: matchedContacts.map(c => c._id) } }
    ]
  });

  // STEP 4: Find oldest primary
  const primaries = allRelated
    .filter(c => c.linkPrecedence === "primary")
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

  const truePrimary = primaries[0];

  // STEP 5: Convert extra primaries to secondary
  for (const primary of primaries.slice(1)) {
    primary.linkPrecedence = "secondary";
    primary.linkedId = truePrimary._id;
    await primary.save();
  }

  // STEP 6: Create secondary if new info
  const existingEmails = new Set(allRelated.map(c => c.email));
  const existingPhones = new Set(allRelated.map(c => c.phoneNumber));

  if (
    (email && !existingEmails.has(email)) ||
    (phoneNumber && !existingPhones.has(phoneNumber))
  ) {
    await Contact.create({
      email,
      phoneNumber,
      linkPrecedence: "secondary",
      linkedId: truePrimary._id
    });
  }

  // STEP 7: Final fetch
  const finalContacts = await Contact.find({
    $or: [
      { _id: truePrimary._id },
      { linkedId: truePrimary._id }
    ]
  });

  const emails = [...new Set(finalContacts.map(c => c.email).filter(Boolean))];
  const phoneNumbers = [...new Set(finalContacts.map(c => c.phoneNumber).filter(Boolean))];

  return {
    primaryContatctId: truePrimary._id,
    emails,
    phoneNumbers,
    secondaryContactIds: finalContacts
      .filter(c => c.linkPrecedence === "secondary")
      .map(c => c._id)
  };
};