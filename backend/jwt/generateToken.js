import jwt from "jsonwebtoken"

// const createTokenAndSaveCookies=(userId,res)=>{
//     const token=jwt.sign({userId},process.env.JWT_TOKEN,
//         {
//             expiresIn:"5d",
//         }
//     );
//     res.cookie("jwt",token,{
//        httpOnly:true, //xss ATTACK SAFE
//        secure:true,
//        sameSite:"strict",// csrf attack safe
//     });

// };
// export default createTokenAndSaveCookies;

const createTokenAndSaveCookies = (userId, res) => {
    const token = jwt.sign({ userId }, process.env.JWT_TOKEN, {
      expiresIn: "5d",
    });
  
    res.cookie("jwt", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "Strict" : "Lax",
    maxAge: 5 * 24 * 60 * 60 * 1000, // 5 days
    });
  };
  export default createTokenAndSaveCookies;

  