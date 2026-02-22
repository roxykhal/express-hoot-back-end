const mongoose = require('mongoose')

const commentSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true
    },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);


const hootSchema = new mongoose.Schema(
  {
    title: {
      type: String,

    },
    text: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: false,
      enum: ['News', 'Sports', 'Games', 'Movies', 'Music', 'Television'],
    },
    //each user is an author, so we reference user to store which user created which Hoot
    //We use objectId to get a unique pointer to the user document
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    comments: [commentSchema]
  },
  { timestamps: true }
);

const Hoot = mongoose.model("Hoot", hootSchema)

module.exports = Hoot;