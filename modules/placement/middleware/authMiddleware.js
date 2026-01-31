//check login
const jwt= require('jsonwebtoken');
const requireAuth = (req, res, next) => {
    if (req.session && req.session.userId) {
        //return res.status(401).json({ error: 'Unauthorized: Please log in' });
        return next();
    }
    const token= req.cookies['session_token'];
    if(token){
        try{
            const decoded=jwt.verify(token,process.env.JWT_SECRET);
            req.session.userId=decoded.id || decoded._id || decoded.user._id;
            return next();
        }catch(err){
            console.log("Bridge failed: Invalid token");
        }
    }
    return res.status(401).json({error:'Unauthorized : Please log in'});

};

//  Check if user is an Admin 
const requireAdmin = (req, res, next) => {
    
    //const User = require('../models/User'); // Import inside function to avoid circular dependency issues
    if(!req.session || !req.session.userId){
        return res.status(401).json({error: 'Unauthorized'});
    }
    


    User.findById(req.session.userId)
        .then(user => {
            if (!user || user.role !== 'admin') {
                return res.status(403).json({ error: 'Access Denied: Admins Only' });
            }
            next();
        })
        .catch(err => {
            console.error(err);
            res.status(500).json({ error: 'Server Error during Auth' });
        });
};


module.exports = { requireAuth, requireAdmin };