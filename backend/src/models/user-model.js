import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    // unique + lowercase + trim: "Ayse@X.com " ile "ayse@x.com" aynı hesap sayılır
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Düz parola asla tutulmaz, sadece bcrypt hash'i
    passwordHash: { type: String, required: true },
  },
  {
    timestamps: true,
    toJSON: {
      // res.json(user) her yerde hash'i ve __v'yi kendiliğinden gizler
      transform(doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const User = mongoose.model("User", userSchema);
