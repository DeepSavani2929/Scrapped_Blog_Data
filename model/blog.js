const mongoose = require("mongoose")
const blogSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },

    date:{
        type: Date,
        required: true
    },

    // slug:{
    //     type: String
    // },

    category: {
         type: String,
         required: true
    },

    // url: {
    //     type: String,
        
    // }

})

const blog = mongoose.model("Blog", blogSchema)
module.exports =  blog;