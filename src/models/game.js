import mongoose from 'mongoose'

const gameSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  genre: { type: String, required: true, trim: true, maxlength: 60 },
  platform: { type: String, required: true, trim: true, maxlength: 60 },
  releaseYear: { type: Number, required: true, min: 1950, max: 2100, validate: Number.isInteger },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true, versionKey: false })

gameSchema.index({ owner: 1, createdAt: -1, _id: -1 })

export const Game = mongoose.model('Game', gameSchema)
