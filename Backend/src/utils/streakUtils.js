const getDateKey = (timeZone = "Asia/Kolkata") => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
};

const getYesterday = (dateKey) => {
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().split("T")[0];
};

const updateStreak = async (user) => {
  const today = getDateKey();

  if (user.lastActivityDate === today) {
    return user;
  }

  const yesterday = getYesterday(today);

  if (user.lastActivityDate === yesterday) {
    user.currentStreak += 1;
  } else {
    user.currentStreak = 1;
  }

  user.longestStreak = Math.max(user.currentStreak, user.longestStreak);

  user.totalActiveDays += 1;
  user.lastActivityDate = today;

  await user.save();

  return user;
};

module.exports = { updateStreak, getDateKey };
