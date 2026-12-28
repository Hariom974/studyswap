import{describe,it,expect}from"vitest";import{makeUsers,makeRooms,matchScore,fmtTime,levelFromXp,validBooking}from"./lib";
describe("StudySwap core",()=>{it("60 international sample users",()=>{const u=makeUsers();expect(u).toHaveLength(60);expect(new Set(u.map(x=>x.country)).size).toBeGreaterThan(15);expect(u.every(x=>x.sample&&x.teach!==x.learn)).toBe(true)});
it("24 rooms",()=>{expect(makeRooms(makeUsers())).toHaveLength(24)});
it("perfect swap scores highest",()=>{const u=makeUsers()[0];expect(matchScore(u,u.learn,u.teach)).toBeGreaterThan(matchScore(u,"Chess","Dance"))});
it("timer format",()=>{expect(fmtTime(1500)).toBe("25:00");expect(fmtTime(65)).toBe("01:05")});
it("levels",()=>{expect(levelFromXp(0)).toBe(1);expect(levelFromXp(1800)).toBe(4)});
it("booking validation",()=>{expect(validBooking("2099-01-01","10:00")).toBe(true);expect(validBooking("","")).toBe(false)})});
