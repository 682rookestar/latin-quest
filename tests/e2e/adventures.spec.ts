import { expect, test } from "@playwright/test";
import { adventureFor, adventureIds, TEMPLE_ID } from "../../lib/temple";
import { locks } from "../adventure-bank";

test("pupil can escape all five adventures with independent saved scores",async({page,baseURL})=>{
  test.setTimeout(480000);
  expect(baseURL).toBe("http://127.0.0.1:3100");
  const errors:string[]=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("response",r=>{if(r.status()>=400 && r.url().includes("/temple/"))errors.push(r.url())});
  await page.goto("/login");
  await page.getByPlaceholder("email").fill("qa.pupil1@hallifordschool.co.uk");
  await page.getByPlaceholder("password").fill("Local-QA-Only!7294");
  const button=(name:string)=>page.getByRole("button",{name,exact:true});
  await button("Sign in").click();
  await expect(page).toHaveURL(/\/learn/,{timeout:30000});
  const checks:number[]=[];
  const chapters=["The Olympian Gods","Roman Heroes","Roman Gods","Favour and Punishment","Festivals, Games and Shows"];
  for(const id of adventureIds.filter(id=>id!==TEMPLE_ID)){
    const adventure=adventureFor(id)!;
    await page.setViewportSize(adventure.number%2?{width:375,height:812}:{width:1200,height:900});
    await page.goto("/learn");
    await page.getByRole("link").filter({hasText:chapters[adventure.number-1]}).click();
    const card=page.getByRole("link").filter({hasText:adventure.title});
    await card.click();
    const solved=(n:number)=>page.getByText(n+" / 20 solved",{exact:true});
    await expect(page.getByText(/\/ 20 solved/)).toBeVisible({timeout:20000});
    if(await button("Play again").isVisible())await button("Play again").click();
    const active=page.locator('button[data-active="true"]');
    const dialog=page.getByRole("dialog");
    for(const [i,lock] of locks[adventure.number-1].entries()){
      await expect(solved(i)).toBeVisible();
      if(i===4)await page.reload();
      if(i===0)await page.screenshot({path:"test-results/adventure-"+adventure.number+".png",animations:"disabled"});
      await active.click();
      await expect(dialog).toBeVisible();
      const earliest=checks.at(-55);
      if(earliest && Date.now()<earliest+61000)await page.waitForTimeout(earliest+61000-Date.now());
      if(i===0){
        for(const name of lock.wrong!)await button(name).click();
        checks.push(Date.now());
        await button("Unlock").click();
        await expect(dialog.getByText(/Still sealed/)).toBeVisible();
        await button("Reset").click();
        checks.push(Date.now());
        await button("Hint").click();
        await expect(dialog.getByText(/ means /)).toBeVisible();
      }
      for(const name of lock.clicks)await button(name).click();
      if(i===1)await page.screenshot({path:"test-results/lock-"+adventure.number+".png",animations:"disabled"});
      expect(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth+1)).toBe(true);
      checks.push(Date.now());
      await button("Unlock").click();
      await expect(dialog).toHaveCount(0,{timeout:10000});
      if(i%4===3 && i<19)await button("Pass through the gate").click();
    }
    await expect(page.getByText(/19\/20 first time · 95%/)).toBeVisible();
    await page.reload();
    await expect(page.getByText(/21 attempts · 1 hint · .*Score saved/)).toBeVisible();
    await page.getByRole("link",{name:"Back to chapter"}).click();
    await expect(card).toContainText("Best: 95%");
    console.log(adventure.title,"saved");
  }
  expect(errors).toEqual([]);
});
