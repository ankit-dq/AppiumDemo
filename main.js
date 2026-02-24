const {remote} = require('webdriverio');
const {path, dirname} = require('path');
const fs = require('fs')

const runAndroidApp = true; // set to true to run the Android app, if false, will run iOS app

const APIkey = 'Your API key goes here'; 


console.log(path)
console.log(__dirname)
// console.log(path.join(__dirname))


const androidCapabilities = {
  platformName: 'Android',
  'appium:automationName': 'AxeUiAutomator2',
  'appium:deviceName': 'Pixel_6_Pro_API_33',
  'appium:app': (__dirname, './app-sample-debug.apk'),
  'appium:appActivity': '.MainActivity',
  'appium:appPackage': 'com.deque.mobile.axedevtoolssampleapp',
  // 'appium:key': APIkey,
};

const iosCapabilities = {
  platformName: 'iOS',
  'appium:automationName': 'AxeXCUITest', 
  'appium:deviceName': 'iPhone 16 Pro',
  'appium:platformVersion': '18.1',
  'appium:udid': '6F7D7944-A6EF-4A82-8928-E98971AF9C1C', // run in terminal: xcrun simctl list | grep Booted,
  'appium:bundleId': 'com.dequesystems.axe-devtools-ios-sample-app'
  // 'appium:key': APIkey,
}



// SAUCE capabilities
const sauce_android_capabilities = {
  platformName: 'Android',
  'appium:platformVersion': '1[0-9]',
  'appium:automationName': 'AxeUIAutomator2', // New Automation name goes here
  'appium:app': 'storage:filename=XXXXXXXXXx',
  'appium:appPackage': 'xxxxxxxxxx',
  'appium:autoGrantPermissions': true,
  'appium:autoAcceptAlerts': true,
  'appium:newCommandTimeout': 90,
  'sauce:options': {
    name: "Android Driver - Testing appium2-deque-accessibility",
    appiumVersion: 'appium2-deque-accessibility',
  },
}




const sauce_ios_capabilities = {
  platformName: 'iOS',
  'appium:app': 'storage:filename=AW Sauce Demo App.ipa', 
  // 'appium:app': 'storage:filename=app-sample-debug.ipa', // The filename of the mobile app
  'appium:deviceName': 'iPhone 13',
  'appium:platformVersion': '18.4',
  'appium:automationName': 'AxeXCUITEST',
  'sauce:options': {
     appiumVersion: 'appium2-deque-accessibility',
     build: 'appium-build-G0X9Q',
     name: 'sauceAppium_test',
     resigningEnabled: true,
   },
 };



const wdOpts = {
  hostname: process.env.APPIUM_HOST || 'localhost',
  port: parseInt(process.env.APPIUM_PORT, 10) || 4723,
  logLevel: 'info',
  capabilities: runAndroidApp ? androidCapabilities : iosCapabilities
}

const sauce_wdopts = {
  // us west 1 remote webdriver endpoint
  // us east 4 remote webdriver endpoint
  // eu central 1 remote webdriver endpoint
  user: 'Your Sauce Labs Username goes here',
  key: 'Your Sauce Labs Access Key goes here',
  hostname: 'ondemand.eu-central-1.saucelabs.com',
  port: 443,
  baseUrl: 'wd/hub',
  capabilities: sauce_ios_capabilities
}

async function runTest() {
  if (runAndroidApp) {
    await scanAndroidApp();
  } else {
    await scaniOSApp();
  }
}

async function writeLocalReport(result){
    const timestamp = new Date().toISOString().replace(/:/g, '-');
    fs.writeFile(`./axeResult-${timestamp}.json`, JSON.stringify(result, null, 2), (err) => {
      if (err) throw err
      console.log('The file has been saved!')
    })
  }


async function scaniOSApp() {
  const driver = await remote(wdOpts);
  try {
    // This will start the accessibility scan and upload the results to Dashboard
    const settings = { apiKey: APIkey}
    const result = await driver.execute('mobile: axeScan', settings)
    // await writeLocalReport(result);
  } finally {
   // await driver.pause(1000);
    await driver.deleteSession();
  }
}

async function scanAndroidApp() {
  const driver = await remote(wdOpts);
  try {
    // click on "Start XML" button with text
    const startXMLButton = await driver.$('//android.widget.Button[@text="Start XML"]');
    await startXMLButton.click();
    const settings = { apiKey: APIkey }
    const results1 = await driver.execute('mobile: axeScan', settings)
    await writeLocalReport(result1);
    // click on "Next" button
    const nextButton = await driver.$('//android.widget.Button[@text="Next"]');
   await nextButton.click();
  //  const settings = { apiKey: APIkey }
   const result2 = await driver.execute('mobile: axeScan', settings)
  //  let path = try axe?.

    // click on a View with content description "Catalog"
    const catalogButton = await driver.$('//android.widget.FrameLayout[@content-desc="Catalog"]');
    await catalogButton.click();
    const result3 = await driver.execute('mobile: axeScan', settings);
    // await console.log(result3)
    // This will start the accessibility scan and upload the results to Dashboard
    const result4 = await driver.execute('mobile: axeScan', settings)
  } finally {
   // await driver.pause(1000);
    await driver.deleteSession();
  }
}

runTest().catch(console.error);