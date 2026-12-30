# Viva notes (Hinglish)

## Project ek minute mein

Student resume upload karta hai. Gemini usme se skills, projects aur education nikalta hai. Hamara apna code un skills ko 8 careers se compare karke match % deta hai. Jo skills missing hain, unka roadmap banta hai official course links ke saath. Insights page par charts hain, aur chatbot career ke sawaalon ke jawab deta hai.

## Phase 1: Setup aur login

**Password kaise store hota hai?** Sirf bcrypt hash save hota hai, 12 salt rounds ke saath. Hash se password wapas nahi nikalta.

**JWT kya hai aur kahan rakha hai?** Server ka signed token jisme user ID aur expiry hai. Hum use httpOnly cookie mein rakhte hain, kyunki localStorage ko JavaScript padh sakti hai aur XSS mein token chori ho sakta hai.

**CSRF se bachav?** Cookie `SameSite=Lax` hai, isliye doosri site ke POST request ke saath nahi jaati.

**Frontend aur backend dono mein validation kyun?** Koi bhi Postman se seedha API call kar sakta hai. Asli check server par Zod karta hai.

## Phase 2: Resume

**PDF kahan save hoti hai?** Kahin nahi. Multer memory storage use hota hai, file RAM mein rehti hai aur request ke baad chali jaati hai.

**File sach mein PDF hai, kaise pata?** Extension badli ja sakti hai, isliye file ke pehle bytes `%PDF-` check hote hain. Limit 5 MB hai.

**AI galat JSON de to?** Request ke saath JSON schema bhejte hain, phir jawab ko Zod se dobara check karte hain. Galat ho to clear error aata hai aur kuch save nahi hota.

**AI galat skill nikaale to?** Student pehle draft dekhta aur sudharta hai. Save tabhi hota hai jab woh button dabata hai.

**429 error kya hai?** Gemini ki request limit khatam. Hum 2 baar wait karke retry karte hain, phir user ko message dikhate hain.

## Phase 3: Match score

**Formula?** matched weight / total weight * 100. Core = 3, important = 2, useful = 1.

**Example?** Java, SQL, Git wala student: 3 + 3 + 2 = 8. Java Developer ka total 18 hai. 8/18 = 44%.

**Score AI se kyun nahi nikala?** AI same input par alag jawab de sakta hai. Hamara formula hamesha same score deta hai aur hum use samjha sakte hain.

**Normalization kya hai?** "ReactJS", "React.js" aur "react js" sab "React" ban jaate hain. Nahi to same skill missing dikhti.

**Weights kahan se aaye?** Hamari team ka judgement hai, survey data nahi. Yeh project ki ek limitation hai.

## Phase 4: Roadmap

**AI kya karta hai aur hum kya?** Skills ka order, weeks aur links hamare database se aate hain. AI sirf "kyun", topics aur practice project likhta hai.

**Links AI se kyun nahi liye?** AI aise links bana sakta hai jo exist nahi karte. Hamare links official sites ke hain.

**AI band ho to?** Standard plan banta hai aur page par likha hota hai ki yeh standard plan hai.

**Checkbox tick karne par kya hota hai?** Skill "learned" ban jaati hai aur match % badh jaata hai.

## Phase 5: Analytics aur chatbot

**Aggregation pipeline kya hai?** MongoDB mein data stages se guzarta hai. Common gaps ke liye: `$match` (career chuna ho), `$lookup` (role jodo), `$setDifference` (missing skills), `$unwind`, `$group` (count), `$sort`, `$limit`.

**`$lookup` kya hai?** Do collections ko jodna, SQL ke JOIN jaisa.

**Insights ka data asli hai?** Demo ke 24 profiles banaye hue hain, aur page par yeh likha hota hai. Naye students ka data asli hota hai.

**Chatbot ko context kaise milta hai?** Har sawaal ke saath student ki skills, top matches aur pichhle 10 messages jaate hain. Naam aur email nahi jaate.

**Prompt injection kya hai?** Resume ya chat mein chhupa instruction jo AI ko behkaye. Hum AI ko batate hain ki document sirf data hai, output schema se check karte hain, aur AI ke paas database ka access nahi hai. Isse risk kam hota hai, zero nahi.

## Phase 6: Deploy

**CORS problem kaise solve ki?** Browser sirf Vercel ke address se baat karta hai. Vercel `/api` ko Render par bhejta hai, isliye browser ke liye sab ek hi site hai.

**Secrets kahan hain?** Local mein `.env`, jo Git mein nahi jaati. Deploy par Render ke environment variables mein.

## Aur aane wale sawaal

**Limitations?** Sirf 8 careers. Weights hamara judgement hai. Score skill ka level nahi naapta. AI galti kar sakta hai.

**Future scope?** Aur careers, job portal ka data, skill tests, password reset, admin panel.

**Kaunsa SDLC model?** Incremental: 6 phases, har phase build aur test karke agla.

**Testing kaise ki?** 30 automated tests: login, upload, score, roadmap, chat, analytics. Gemini ki jagah ek local nakli server use hota hai, taaki tests bina key ke chalein.
