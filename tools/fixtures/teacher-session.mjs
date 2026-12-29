// Test fixture: a verified teacher session without contacting the real teacher service.
// Since 1.97 teacher-only screens (Vatandaş Bilimi, Sınıf Modu, research creation …) require an
// online-verified teacher session; older UI checks predate that gate and use this fixture.
export const TEST_TEACHER_TOKEN = "a".repeat(64);

export async function teacherSession(page) {
  await page.context().route("**/teacher/session", (route) => route.fulfill({
    status: 200, contentType: "application/json", body: JSON.stringify({ active: true, expiresAt: null }),
  }));
  await page.evaluate((token) => {
    sessionStorage.setItem("kampusai:teacher-session", token);
    window.dispatchEvent(new Event("da:teacher-auth"));
    App.workspaceNavigation.setMode("educator");
  }, TEST_TEACHER_TOKEN);
}
