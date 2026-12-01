import mongoose, { Document, Schema, Types } from "mongoose";

export interface IResume extends Document {
  studentId:   Types.ObjectId;
  userId:      Types.ObjectId;
  fileName:    string;
  filePath:    string;
  fileSize:    number;
  mimeType:    string;
  isActive:    boolean;
  uploadedAt:  Date;
  parsedData?: {
    skills:         string[];
    education:      { degree:string; institution:string; branch:string; cgpa?:number; year?:string }[];
    certifications: { title:string; issuer:string; year?:string }[];
    projects:       { title:string; description:string; technologies:string[] }[];
    atsScore:       number;
    breakdown:      { label:string; score:number; color:string }[];
    suggestions:    { text:string; priority:string }[];
  };
  createdAt:   Date;
  updatedAt:   Date;
}

const ResumeSchema = new Schema<IResume>(
  {
    studentId:  { type: Schema.Types.ObjectId, ref: "Student", required: true },
    userId:     { type: Schema.Types.ObjectId, ref: "User",    required: true },
    fileName:   { type: String, required: true },
    filePath:   { type: String, required: true },
    fileSize:   { type: Number, required: true },
    mimeType:   { type: String, required: true },
    isActive:   { type: Boolean, default: true },
    uploadedAt: { type: Date, default: Date.now },
    parsedData: { type: Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

ResumeSchema.index({ studentId: 1 });

export const Resume = mongoose.model<IResume>("Resume", ResumeSchema);
