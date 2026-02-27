import { Request, Response } from "express";
import { processIdentity } from "../services/identityService";

export const identifyContact = async (req: Request, res: Response) => {
  const { email, phoneNumber } = req.body;

  if (!email && !phoneNumber) {
    return res.status(400).json({
      error: "Provide at least email or phoneNumber"
    });
  }

  try {
    const result = await processIdentity(email, phoneNumber);
    return res.status(200).json({ contact: result });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};