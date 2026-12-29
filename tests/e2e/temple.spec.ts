import { expect,test } from "@playwright/test";

test("local pupil solves the temple and saves only the first try", async ({page,baseURL})=>{
  test.setTimeout(180000);
  expect(baseURL).toBe("http://127.0.0.1:3100");
  const errors: string[] = [];
  page.on("pageerror",e=>errors.push(e.message));
  await page.setViewportSize({width:390,height:844});
  await page.goto("/login");
  await page.getByPlaceholder("email").fill("qa.pupil2@hallifordschool.co.uk");
  await page.getByPlaceholder("password").fill("Local-QA-Only!7294");
  await page.getByRole("button",{name:"Sign in"}).click();
  await expect(page).toHaveURL(/\/learn/,{timeout:30000});
  await page.getByRole("link").filter({hasText:"Prophecy"}).click();
  await page.getByRole("link").filter({hasText:"Escape from the Temple"}).click();
  const btn=(name:string)=>page.getByRole("button",{name:new RegExp("^"+name+"$","i")});
  const press=async(name:string)=>btn(name).click({timeout:6000});
  const dialog=page.getByRole("dialog");
  const moves = [
    ["Light 1","Light 3"],Array(3).fill("Add words"),["Boy","Girl","Youth"],Array(5).fill("Turn right"),
    Array(3).fill("Turn left"),["Light 2","Light 4","Light 5"],["Near","Far","Near","Far"],Array(7).fill("Add words"),
    [...Array(3).fill("Add words"),...Array(3).fill("Add coins")],Array(2).fill("Turn right"),
    [...Array(4).fill("Add words"),...Array(8).fill("Add coins")],["Sibyl","King","Girl","Boy"],
    ["Boy","Sleep","Girl","Reply"],["Girl","Ask","Youth","Warn"],["Light 1","Light 2","Light 4"],
    ["Girl","Sleep","Boy","Sleep"],["Far","Far","Near"],["Sibyl","You","Both"],
    ["Coin","Flame","Scroll","Star"],["Girl","Ask","Boy","Warn","Sibyl","Reply"],
  ];
  await expect(page.getByText(/\/ 20 solved/)).toBeVisible({timeout:30000});
  if (await btn("Play again").isVisible()) await press("Play again");
  for(let i=0;i<20;i++){
    await expect(page.getByText(i+" / 20 solved",{exact:true})).toBeVisible({timeout:10000});
    if(i===0 || i===16) await page.screenshot({path:`test-results/temple-${i}.png`,animations:"disabled"});
    if(i===5) {
      await page.reload();
      await expect(page.getByText("5 / 20 solved",{exact:true})).toBeVisible();
      await press("Revisit The Atrium");
      await page.getByRole("button",{name:/Return to the mission/}).click();
    }
    await page.locator('button[data-active="true"]').click();
    await expect(dialog).toBeVisible();
    if(i===0) {
      await press("Light 2"); await press("Activate");
      await expect(page.getByText(/Still sealed/)).toBeVisible();
      await press("Hint");await expect(page.getByText(/Prīma means first/)).toBeVisible();
      await page.reload(); await page.locator('button[data-active="true"]').click();
      await expect(page.getByText(/Prīma means first/)).toBeVisible();
    }
    for(const action of moves[i]) await press(action);
    if(i===3 || i===19) await page.screenshot({path:`test-results/temple-${i}.png`,animations:"disabled"});
    expect(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth+1)).toBe(true);
    await dialog.getByRole("button",{name:/^(Activate|Make trade|Perform)$/i}).click();
    await expect(dialog).toHaveCount(0,{timeout:12000});
    if(i%4===3 && i<19) await press("Pass through the gate");
    if(i===7) await page.setViewportSize({width:1280,height:900});
  }
  await expect(page.getByText(/19\/20 first time · 95%/)).toBeVisible();
  await expect(page.getByText(/Score saved/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/19\/20 first time · 95%/)).toBeVisible();
  await expect(page.getByText(/21 attempts · 1 hints?/)).toBeVisible();
  await page.getByRole("link",{name:"Back to chapter"}).click();
  await expect(page.getByRole("link").filter({hasText:"Escape from the Temple"})).toContainText("Best: 95%");
  expect(errors).toEqual([]);
});
