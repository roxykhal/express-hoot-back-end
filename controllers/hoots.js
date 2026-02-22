const express = require("express");
const verifyToken = require("../middleware/verify-token.js");
const Hoot = require("../models/hoot.js");
const { verify } = require("jsonwebtoken");
const router = express.Router();

//Create a Hoot
router.post("/", verifyToken, async (req, res) => {
    //“Store this hoot in the database as belonging to this user.”
try {req.body.author = req.user._id;

//"Create a new document in the database using the data inside req.body."
    const hoot = await Hoot.create(req.body);

    //“When I send the response back to the frontend, replace the author ID with the full user object.”
    hoot._doc.author = req.user;
    res.status(201).json(hoot);

} catch (err) {
    res.status(500).json({ err: err.message})
}})


module.exports = router;

//Find all Hoots
router.get('/', verifyToken, async (req, res) => {
    try {
        const hoots = await Hoot.find({})
    //look at author field (stored as a user objectid) and query users collection for that id
    //replace the id in the returned result with the full user document
        .populate("author")
        .sort({createdAt: "desc" })
    res.status(200).json(hoots);
    } catch(err) {
        res.status(500).json({ err: err.message })
    }
})

//find a specific Hoot by id (Show route)
router.get('/:hootId', verifyToken, async (req, res) => {
    try {
        const hoot = await Hoot.findById(req.params.hootId).populate([
            'author',
            'comments.author',
        ]);
        res.status(200).json(hoot);
    } catch (err) {
    res.status(500).json({ err: err.message })
    }
})

//update a single Hoot
router.put('/:hootId', verifyToken, async (req, res) => {
    try {
        //Find the Hoot
        const hoot = await Hoot.findById(req.params.hootId);

        //Check permissions
        if(!hoot.author.equals(req.user._id)) {
            return res.status(403).send("Your not allowed to do that")
        }

        //Update hoot
        const updatedHoot = await Hoot.findByIdAndUpdate(
            //finds one Id from the url
            req.params.hootId,
            //takes fields from req.boxdy and updates those fields on that hoot, does not create a new one
            req.body,
            //mongoose document that returns the updated document
            {new: true}
        );

        //when i send response back to frontend, replace author id for full user object
        updatedHoot._doc.author  = req.user;

        //Issue json response
        res.status(200).json(updatedHoot)
    } catch (err) {
        res.status(500).json({ err: err.message })
    }
})

//delete Hoot
router.delete("/:hootId", verifyToken, async (req, res) => {
  try {
    const hoot = await Hoot.findById(req.params.hootId);

      //is the logged in user, not the author of this hoot. Comparing authors objectId
    //with logged in users objectId
    if (!hoot.author.equals(req.user._id)) {
      return res.status(403).send("You're not allowed to do that!");
    }

    const deletedHoot = await Hoot.findByIdAndDelete(req.params.hootId);
    res.status(200).json({message: "Hoot deleted successfully"})
 
  } catch (err) {
    res.status(500).json({ err: err.message });
  }
});

//create comment
router.post('/:hootId/comments', verifyToken, async (req, res) => {
    try {
        req.body.author = req.user._id;
        const hoot = await Hoot.findById(req.params.hootId)
        hoot.comments.push(req.body);
        await hoot.save();

        //find newly created comment
        const newComment = hoot.comments[hoot.comments.length - 1];

        //Before sending this response, override author with the full user object
        newComment._doc.author = req.user;

        //respond with the newComment
        res.status(201).json(newComment)
    } catch (err) {
        res.status(500).json({ err: err.message})
    }
    
})

router.put("/:hootId/comments/:commentId", verifyToken, async (req, res) => {
  try {
    //without this link hoot.comments doesn't exist, comments live inside the hoot document
    const hoot = await Hoot.findById(req.params.hootId);
    //this line only works because we fetched the hoot first
    const comment = hoot.comments.id(req.params.commentId);

    // ensures the current user is the author of the comment
    //toString because its objectId and req.user is string, so we need to compare the same type 
    if (comment.author.toString() !== req.user._id) {
      return res.status(403).json({ message: "You are not authorized to edit this comment" });
    }

    //comment.text is the text field inside the comment subdocument
    //req.body.text, whatever the user typed into the edit form and sent
    //take whatever the user just typed and overwrite the stored comments
    //text with it
    comment.text = req.body.text;
    await hoot.save();
    res.status(200).json({ message: "Comment updated successfully" });
  } catch (err) {
    res.status(500).json({ err: err.message });
  }
});

//comment.text what was written
//comment.author the ID of the user who wrote it

//delete Hoot
// controllers/hoots.js

router.delete("/:hootId/comments/:commentId", verifyToken, async (req, res) => {
  try {
    const hoot = await Hoot.findById(req.params.hootId);

    const comment = hoot.comments.id(req.params.commentId);

    // ensures the current user is the author of the comment
    if (comment.author.toString() !== req.user._id) {
      return res
        .status(403)
        .json({ message: "You are not authorized to edit this comment" });
    }

  //req.params.commentId finds the id in the url to delete the comment, and comments.id matches it to the subdocument in the array 
  const deletedComment = hoot.comments.id(req.params.commentId);
  //mongoose method on deleting subdocuments
  deletedComment.deleteOne();    
    await hoot.save();
    res.status(200).json({ message: "Comment deleted successfully" });
  } catch (err) {
    res.status(500).json({ err: err.message });
  }
});
