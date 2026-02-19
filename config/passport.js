const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const jwt = require("jsonwebtoken");
const User = require("../models/User");

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.APP_CLIENT_ID,
      clientSecret: process.env.APP_CLIENT_SECRET,
      callbackURL: "https://salon-app-backend-jxd0.onrender.com/api/auth/google/callback",
    },
    async (_, __, profile, done) => {
      try {
        let user = await User.findOne({
          $or: [
            { googleId: profile.id },
            { email: profile.emails[0].value }
          ]
        });

        // ✅ If user exists but is LOCAL → upgrade account
        if (user && user.provider === "local") {
          user.provider = "google";
          user.googleId = profile.id;
          await user.save();
        }

        // ✅ Create new Google user
        if (!user) {
          user = await User.create({
            firstname: profile.name.givenName,
            lastname: profile.name.familyName,
            email: profile.emails[0].value,
            provider: "google",
            googleId: profile.id,
            role: "customer",
          });
        }

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);


module.exports = passport;
