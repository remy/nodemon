<p align="center">
  <a href="https://nodemon.io/"><img src="https://user-images.githubusercontent.com/13700/35731649-652807e8-080e-11e8-88fd-1b2f6d553b2d.png" alt="Nodemon Logo"></a>
</p>

# nodemon

nodemon is a tool that helps develop Node.js based applications by automatically restarting the node application when file changes in the directory are detected.

nodemon does **not** require *any* additional changes to your code or method of development. nodemon is a replacement wrapper for `node`. To use `nodemon`, replace the word `node` on the command line when executing your script.

[![NPM version](https://badge.fury.io/js/nodemon.svg)](https://npmjs.org/package/nodemon)
[![Backers on Open Collective](https://opencollective.com/nodemon/backers/badge.svg)](#backers) [![Sponsors on Open Collective](https://opencollective.com/nodemon/sponsors/badge.svg)](#sponsors)

# Installation

Either through cloning with git or by using [npm](http://npmjs.org) (the recommended way):

```bash
npm install -g nodemon # or using yarn: yarn global add nodemon
```

And nodemon will be installed globally to your system path.

You can also install nodemon as a development dependency:

```bash
npm install --save-dev nodemon # or using yarn: yarn add nodemon -D
```

With a local installation, nodemon will not be available in your system path, so you can't use it directly from the command line. Instead, the local installation of nodemon can be run by calling it from within an npm script (such as `npm start`) or using `npx nodemon`.

# Usage

nodemon wraps your application, so you can pass all the arguments you would normally pass to your app:

```bash
nodemon [your node app]
```

For CLI options, use the `-h` (or `--help`) argument:

```bash
nodemon -h
```

Using nodemon is simple, if my application accepted a host and port as the arguments, I would start it like so:

```bash
nodemon ./server.js localhost 8080
```

Any output from this script is prefixed with `[nodemon]`, otherwise all output from your application, errors included, will be echoed out as expected.

You can also pass the `inspect` flag to node through the command line as you would normally:

```bash
nodemon --inspect ./server.js 80
```

If you have a `package.json` file for your app, you can omit the main script entirely and nodemon will read the `package.json` for the `main` property and use that value as the app ([ref](https://github.com/remy/nodemon/issues/14)).

nodemon will also search for the `scripts.start` property in `package.json` (as of nodemon 1.1.x).

Also check out the [FAQ](https://github.com/remy/nodemon/blob/master/faq.md) or [issues](https://github.com/remy/nodemon/issues) for nodemon.

## Automatic re-running

nodemon was originally written to restart hanging processes such as web servers, but now supports apps that cleanly exit. If your script exits cleanly, nodemon will continue to monitor the directory (or directories) and restart the script if there are any changes.

## Manual restarting

Whilst nodemon is running, if you need to manually restart your application, instead of stopping and restarting nodemon, you can type `rs` with a carriage return, and nodemon will restart your process.

## Config files

nodemon supports local and global configuration files. These are usually named `nodemon.json` and can be located in the current working directory or in your home directory. An alternative local configuration file can be specified with the `--config <file>` option.

The specificity is as follows, so that a command line argument will always override the config file settings:

- command line arguments
- local config
- global config

A config file can take any of the command line arguments as JSON key values, for example:

```json
{
  "verbose": true,
  "ignore": ["*.test.js", "**/fixtures/**"],
  "execMap": {
    "rb": "ruby",
    "pde": "processing --sketch={{pwd}} --run"
  }
}
```

The above `nodemon.json` file might be my global config so that I have support for ruby files and processing files, and I can run `nodemon demo.pde` and nodemon will automatically know how to run the script even though there is no out-of-the-box support for processing scripts.

A further example of options can be seen in [sample-nodemon.md](https://github.com/remy/nodemon/blob/master/doc/sample-nodemon.md)

### package.json

If you want to keep all your package configurations in one place, nodemon supports using `package.json` for configuration.
Specify the config in the same format as you would for a config file but under `nodemonConfig` in the `package.json` file, for example, take the following `package.json`:

```json
{
  "name": "nodemon",
  "homepage": "http://nodemon.io",
  "...": "... other standard package.json values",
  "nodemonConfig": {
    "ignore": ["**/test/**", "**/docs/**"],
    "delay": 2500
  }
}
```

Note that if you specify a `--config` file or provide a local `nodemon.json` any `package.json` config is ignored.

*This section needs better documentation, but for now you can also see `nodemon --help config` ([also here](https://github.com/remy/nodemon/blob/master/doc/cli/config.txt))*.

## Using nodemon as a module

Please see [doc/requireable.md](doc/requireable.md)

## Using nodemon as child process

Please see [doc/events.md](doc/events.md#Using_nodemon_as_child_process)

## Running non-node scripts

nodemon can also be used to execute and monitor other programs. nodemon will read the file extension of the script being run and monitor that extension instead of `.js` if there's no `nodemon.json`:

```bash
nodemon --exec "python -v" ./app.py
```

Now nodemon will run `app.py` with python in verbose mode (note that if you're not passing args to the exec program, you don't need the quotes), and look for new or modified files with the `.py` extension.

### Default executables

Using the `nodemon.json` config file, you can define your own default executables using the `execMap` property. This is particularly useful if you're working with a language that isn't supported by default by nodemon.

To add support for nodemon to know about the `.pl` extension (for Perl), the `nodemon.json` file would add:

```json
{
  "execMap": {
    "pl": "perl"
  }
}
```

Now running the following, nodemon will know to use `perl` as the executable:

```bash
nodemon script.pl
```

It's generally recommended to use the global `nodemon.json` to add your own `execMap` options. However, if there's a common default that's missing, this can be merged into the project so that nodemon supports it by default, by changing [default.js](https://github.com/remy/nodemon/blob/master/lib/config/defaults.js) and sending a pull request.

## Monitoring multiple directories

By default nodemon monitors the current working directory. If you want to take control of that option, use the `--watch` option to add specific paths:

```bash
nodemon --watch app --watch libs app/server.js
```

Now nodemon will only restart if there are changes in the `./app` or `./libs` directory. By default nodemon will traverse sub-directories, so there's no need to explicitly include sub-directories.

Nodemon also supports unix globbing, e.g `--watch './lib/*'`. The globbing pattern must be quoted. For advanced globbing, [see `picomatch` documentation](https://github.com/micromatch/picomatch#advanced-globbing), the library that nodemon uses through `chokidar` (which in turn uses it through `anymatch`).

## Specifying extension watch list

By default, nodemon looks for files with the `.js`, `.mjs`, `.coffee`, `.litcoffee`, and `.json` extensions. If you use the `--exec` option and monitor `app.py` nodemon will monitor files with the extension of `.py`. However, you can specify your own list with the `-e` (or `--ext`) switch like so:

```bash
nodemon -e js,pug
```

Now nodemon will restart on any changes to files in the directory (or subdirectories) with the extensions `.js`, `.pug`.

## Ignoring files

By default, nodemon will only restart when a `.js` JavaScript file changes. In some cases you will want to ignore some specific files, directories or file patterns, to prevent nodemon from prematurely restarting your application.

This can be done via the command line:

```bash
nodemon --ignore lib/ --ignore tests/
```

Or specific files can be ignored:

```bash
nodemon --ignore lib/app.js
```

Patterns can also be ignored (but be sure to quote the arguments):

```bash
nodemon --ignore 'lib/*.js'
```

**Important** the ignore rules are patterns matched to the full absolute path, and this determines how many files are monitored. If using a wild card glob pattern, it needs to be used as `**` or omitted entirely. For example, `nodemon --ignore '**/test/**'` will work, whereas `--ignore '*/test/*'` will not.

Note that by default, nodemon will ignore the `.git`, `node_modules`, `bower_components`, `.nyc_output`, `coverage` and `.sass-cache` directories and *add* your ignored patterns to the list. If you want to indeed watch a directory like `node_modules`, you need to [override the underlying default ignore rules](https://github.com/remy/nodemon/blob/master/faq.md#overriding-the-underlying-default-ignore-rules).

## Application isn't restarting

In some networked environments (such as a container running nodemon reading across a mounted drive), you will need to use the `legacyWatch: true` which enables Chokidar's polling.

Via the CLI, use either `--legacy-watch` or `-L` for short:

```bash
nodemon -L
```

Though this should be a last resort as it will poll every file it can find.

## Delaying restarting

In some situations, you may want to wait until a number of files have changed. The timeout before checking for new file changes is 1 second. If you're uploading a number of files and it's taking some number of seconds, this could cause your app to restart multiple times unnecessarily.

To add an extra throttle, or delay restarting, use the `--delay` command:

```bash
nodemon --delay 10 server.js
```

For more precision, milliseconds can be specified.  Either as a float:

```bash
nodemon --delay 2.5 server.js
```

Or using the time specifier (ms):

```bash
nodemon --delay 2500ms server.js
```

The delay figure is number of seconds (or milliseconds, if specified) to delay before restarting. So nodemon will only restart your app the given number of seconds after the *last* file change.

If you are setting this value in `nodemon.json`, the value will always be interpreted in milliseconds. E.g., the following are equivalent:

```bash
nodemon --delay 2.5

{
  "delay": 2500
}
```

## Gracefully reloading your script

It is possible to have nodemon send any signal that you specify to your application.

```bash
nodemon --signal SIGHUP server.js
```

Your application can handle the signal as follows.

```js
process.on("SIGHUP", function () {
  reloadSomeConfiguration();
  process.kill(process.pid, "SIGTERM");
})
```

Please note that nodemon will send this signal to every process in the process tree.

If you are using `cluster`, then each worker (as well as the master) will receive the signal. If you wish to terminate all workers on receiving a `SIGHUP`, a common pattern is to catch the `SIGHUP` in the master, and forward `SIGTERM` to all workers, while ensuring that all workers ignore `SIGHUP`.

```js
if (cluster.isMaster) {
  process.on("SIGHUP", function () {
    for (const worker of Object.values(cluster.workers)) {
      worker.process.kill("SIGTERM");
    }
  });
} else {
  process.on("SIGHUP", function() {})
}
```

## Controlling shutdown of your script

nodemon sends a kill signal to your application when it sees a file update. If you need to clean up on shutdown inside your script you can capture the kill signal and handle it yourself.

The following example will listen once for the `SIGUSR2` signal (used by nodemon to restart), run the clean up process and then kill itself for nodemon to continue control:

```js
// important to use `on` and not `once` as nodemon can re-send the kill signal
process.on('SIGUSR2', function () {
  gracefulShutdown(function () {
    process.kill(process.pid, 'SIGTERM');
  });
});
```

Note that the `process.kill` is *only* called once your shutdown jobs are complete. Hat tip to [Benjie Gillam](http://www.benjiegillam.com/2011/08/node-js-clean-restart-and-faster-development-with-nodemon/) for writing this technique up.

## Triggering events when nodemon state changes

If you want growl like notifications when nodemon restarts or to trigger an action when an event happens, then you can either `require` nodemon or add event actions to your `nodemon.json` file.

For example, to trigger a notification on a Mac when nodemon restarts, `nodemon.json` looks like this:

```json
{
  "events": {
    "restart": "osascript -e 'display notification \"app restarted\" with title \"nodemon\"'"
  }
}
```

A full list of available events is listed on the [event states wiki](https://github.com/remy/nodemon/wiki/Events#states). Note that you can bind to both states and messages.

## Pipe output to somewhere else

```js
nodemon({
  script: ...,
  stdout: false // important: this tells nodemon not to output to console
}).on('readable', function() { // the `readable` event indicates that data is ready to pick up
  this.stdout.pipe(fs.createWriteStream('output.txt'));
  this.stderr.pipe(fs.createWriteStream('err.txt'));
});
```

## Using nodemon in your gulp workflow

Check out the [gulp-nodemon](https://github.com/JacksonGariety/gulp-nodemon) plugin to integrate nodemon with the rest of your project's gulp workflow.

## Using nodemon in your Grunt workflow

Check out the [grunt-nodemon](https://github.com/ChrisWren/grunt-nodemon) plugin to integrate nodemon with the rest of your project's grunt workflow.

## Pronunciation

> nodemon, is it pronounced: node-mon, no-demon or node-e-mon (like pokémon)?

Well...I've been asked this many times before. I like that I've been asked this before. There's been bets as to which one it actually is.

The answer is simple, but possibly frustrating. I'm not saying (how I pronounce it). It's up to you to call it as you like. All answers are correct :)

## Design principles

- Fewer flags is better
- Works across all platforms
- Fewer features
- Let individuals build on top of nodemon
- Offer all CLI functionality as an API
- Contributions must have and pass tests

Nodemon is not perfect, and CLI arguments have sprawled beyond where I'm completely happy, but perhaps they can be reduced a little one day.

## FAQ

See the [FAQ](https://github.com/remy/nodemon/blob/master/faq.md) and please add your own questions if you think they would help others.

## Backers

Thank you to all [our backers](https://opencollective.com/nodemon#backer)! 🙏

[![nodemon backers](https://opencollective.com/nodemon/backers.svg?width=890)](https://opencollective.com/nodemon#backers)

## Sponsors

Support this project by becoming a sponsor. Your logo will show up here with a link to your website. [Sponsor this project today ❤️](https://opencollective.com/nodemon#sponsor)

<div style="overflow: hidden; margin-bottom: 80px;"><!--oc--><a title='Best Australian online casinos. Reviewed by Correct Casinos.' data-id='322445' data-tier='1' href='https://www.correctcasinos.com/australian-online-casinos/'><img alt='Best Australian online casinos. Reviewed by Correct Casinos.' src='https://images.opencollective.com/correct-casinos-australia/c2c57d3/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Casino utan svensk licens 2026: licenserna jämförda, skatt på vinster med räkneexempel, Spelpaus, bonusvillkor, uttag och vanliga frågor.' data-id='404959' data-tier='1' href='https://starwarscasinos.com/'><img alt='Casino utan svensk licens 2026: licenserna jämförda, skatt på vinster med räkneexempel, Spelpaus, bonusvillkor, uttag och vanliga frågor.' src='https://images.opencollective.com/casino-utan-svensk-licens1/5445411/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Buy Instagram Likes' data-id='411448' data-tier='1' href='https://poprey.com/'><img alt='Buy Instagram Likes' src='https://images.opencollective.com/instagram-likes/2a72a03/avatar.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='OnlineCasinosSpelen' data-id='423738' data-tier='1' href='https://onlinecasinosspelen.com'><img alt='OnlineCasinosSpelen' src='https://images.opencollective.com/onlinecasinosspelen/99ac6a2/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Beoordelen van nieuwe online casino&apos;s 2023' data-id='424449' data-tier='1' href='https://Nieuwe-Casinos.net'><img alt='Beoordelen van nieuwe online casino&apos;s 2023' src='https://images.opencollective.com/nieuwecasinos/c67d423/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='SocialWick offers the best Instagram Followers in the market. If you are looking to boost your organic growth, buy Instagram followers from SocialWick' data-id='462750' data-tier='1' href='https://www.socialwick.com/instagram/followers'><img alt='SocialWick offers the best Instagram Followers in the market. If you are looking to boost your organic growth, buy Instagram followers from SocialWick' src='https://images.opencollective.com/instagram-followers-socialwick/9efe0c3/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Buy Telegram Members' data-id='501897' data-tier='1' href='https://buycheapestfollowers.com/buy-telegram-channel-members'><img alt='Buy Telegram Members' src='https://github-production-user-asset-6210df.s3.amazonaws.com/13700/286696172-747dca05-a1e8-4d93-a9e9-95054d1566df.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='We review the entire iGaming industry from A to Z' data-id='504258' data-tier='1' href='https://casinolandia.com'><img alt='We review the entire iGaming industry from A to Z' src='https://images.opencollective.com/casinolandiacom/0ea0db9/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='No deposit casino promo Codes 2024 - The best online Casinos websites. No deposit bonus codes, Free Spins and Promo Codes. Stake, Roobet, Jackpotcity and more.' data-id='540890' data-tier='1' href='https://www.ownedcore.com/casino'><img alt='No deposit casino promo Codes 2024 - The best online Casinos websites. No deposit bonus codes, Free Spins and Promo Codes. Stake, Roobet, Jackpotcity and more.' src='https://images.opencollective.com/casino-usa/e922c5d/avatar.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Boost your social media presence effortlessly with top-quality Instagram and TikTok followers and likes.' data-id='579911' data-tier='1' href='https://leofame.com/buy-instagram-followers'><img alt='Boost your social media presence effortlessly with top-quality Instagram and TikTok followers and likes.' src='https://images.opencollective.com/leofame/2b658cd/avatar.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Social Media Management and all kinds of followers' data-id='587050' data-tier='1' href='https://www.socialfollowers.uk/buy-tiktok-followers/'><img alt='Social Media Management and all kinds of followers' src='https://images.opencollective.com/social-followers/54d38ae/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Buzzvoice is your one-stop shop for all your social media marketing needs. With Buzzvoice, you can buy followers, comments, likes, video views and more!' data-id='646075' data-tier='1' href='https://buzzvoice.com/'><img alt='Buzzvoice is your one-stop shop for all your social media marketing needs. With Buzzvoice, you can buy followers, comments, likes, video views and more!' src='https://images.opencollective.com/buzzvoicecom/c7477dd/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='SocialBoosting: Buy Instagram &amp; TikTok Followers, Likes, Views' data-id='653711' data-tier='1' href='https://www.socialboosting.com/'><img alt='SocialBoosting: Buy Instagram &amp; TikTok Followers, Likes, Views' src='https://images.opencollective.com/socialboosting/7b6b775/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Casino Online Chile' data-id='678929' data-tier='1' href='https://www.acee.cl/'><img alt='Casino Online Chile' src='https://images.opencollective.com/interactive-media-group-ltd/320a3f6/avatar.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='casino online chile' data-id='709152' data-tier='1' href='https://chilecasinoonline.cl/'><img alt='casino online chile' src='https://images.opencollective.com/chilecasinoonline/43c3e6a/avatar.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Bei Releaf erhalten Sie schnell und diskret Ihr Cannabis Rezept online. Unsere Ärzte prüfen Ihre Angaben und stellen bei Eignung das Rezept aus. Anschließend können Sie legal und sicher medizinisches Cannabis über unsere Partnerapotheken kaufen.' data-id='727109' data-tier='1' href='https://releaf.com/de'><img alt='Bei Releaf erhalten Sie schnell und diskret Ihr Cannabis Rezept online. Unsere Ärzte prüfen Ihre Angaben und stellen bei Eignung das Rezept aus. Anschließend können Sie legal und sicher medizinisches Cannabis über unsere Partnerapotheken kaufen.' src='https://images.opencollective.com/releaf-medizinischer-cannabis-shop/7b8d533/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Wolf Winner Casino' data-id='754359' data-tier='1' href='https://www.wolfwinner.fun/en'><img alt='Wolf Winner Casino' src='https://images.opencollective.com/wolf-winner-casino/d3c423b/avatar.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Explore the world of online casinos with Crazy Vegas, featuring casino insights, game guides, exciting offers and the latest industry news.' data-id='756605' data-tier='1' href='https://www.crazyvegas.com/au/online-casinos/'><img alt='Explore the world of online casinos with Crazy Vegas, featuring casino insights, game guides, exciting offers and the latest industry news.' src='https://images.opencollective.com/crazyvegas/960fd37/avatar.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='' data-id='783792' data-tier='1' href='https://time.now/'><img alt='' src='https://images.opencollective.com/time-now/e7347c5/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Best online sports betting and casino company.' data-id='784673' data-tier='1' href='https://global.fun88.com/'><img alt='Best online sports betting and casino company.' src='https://images.opencollective.com/fun88-official/bf2843c/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='บริษัทรับแทงบอลออนไลน์ที่ดีที่สุดในประเทศไทย' data-id='787477' data-tier='1' href='https://www.fun88thx.com/th/'><img alt='บริษัทรับแทงบอลออนไลน์ที่ดีที่สุดในประเทศไทย' src='https://images.opencollective.com/fun88-thailand/81e1909/avatar.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Nhà cái cá cược thể thao trực tuyến tốt nhất tại Việt Nam' data-id='787478' data-tier='1' href='https://www.fun88.com/vn/'><img alt='Nhà cái cá cược thể thao trực tuyến tốt nhất tại Việt Nam' src='https://images.opencollective.com/fun88-vietnam/192b9db/avatar.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='TopKasynoOnline PL' data-id='797659' data-tier='1' href='https://pl.topkasynoonline.com/'><img alt='TopKasynoOnline PL' src='https://images.opencollective.com/topkasynoonline-pl/714b70a/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='SocialDawn is a digital marketing brand focused on social media growth and performance campaigns. We help creators and businesses improve visibility and engagement through data-driven strategies and campaign management.' data-id='800963' data-tier='1' href='https://www.socialdawn.com/'><img alt='SocialDawn is a digital marketing brand focused on social media growth and performance campaigns. We help creators and businesses improve visibility and engagement through data-driven strategies and campaign management.' src='https://images.opencollective.com/socialdawn/963a6d4/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Create the most suitable order for your target audience from Buy.Fans, the world&apos;s most reliable and most preferred social media service platform for 12 years, and strengthen your page!' data-id='806895' data-tier='1' href='https://buy.fans/'><img alt='Create the most suitable order for your target audience from Buy.Fans, the world&apos;s most reliable and most preferred social media service platform for 12 years, and strengthen your page!' src='https://images.opencollective.com/buyfans/8122fa8/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Calculators' data-id='810718' data-tier='1' href='https://calculator.now/'><img alt='Calculators' src='https://images.opencollective.com/calculators/2ed556f/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Exact Time Now on Time.so' data-id='810774' data-tier='1' href='https://time.so/'><img alt='Exact Time Now on Time.so' src='https://images.opencollective.com/time-so/d62b586/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='We are the #1 source for social media advertising on all of the major social networks: Instagram, Youtube, TikTok, Facebook, Twitter X, and Spotify' data-id='812176' data-tier='1' href='https://mysocialfollowing.com/'><img alt='We are the #1 source for social media advertising on all of the major social networks: Instagram, Youtube, TikTok, Facebook, Twitter X, and Spotify' src='https://images.opencollective.com/mysocialfollowing/d10d88d/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Buy TikTok Followers' data-id='819543' data-tier='1' href='https://www.reddit.com/r/TikTokLounge/comments/1rv7lfz/whats_the_best_site_to_buy_tiktok_followers_that/'><img alt='Buy TikTok Followers' src='https://images.opencollective.com/buy-tiktok-followers-6/c1247c2/avatar.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='JBO Vietnam là thương hiệu giải trí trực tuyến nổi bật tại Việt Nam, cung cấp cá cược thể thao, esports, casino trực tuyến và nhiều trò chơi hấp dẫn khác.' data-id='848938' data-tier='1' href='https://www.jbo88vb.com/vn/'><img alt='JBO Vietnam là thương hiệu giải trí trực tuyến nổi bật tại Việt Nam, cung cấp cá cược thể thao, esports, casino trực tuyến và nhiều trò chơi hấp dẫn khác.' src='https://images.opencollective.com/jbo-vietnam/5e66f3a/avatar.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='JBO Thailand คือแพลตฟอร์มความบันเทิงออนไลน์ครบวงจร ให้บริการการเดิมพันกีฬา อีสปอร์ต คาสิโนสด และเกมยอดนิยม ผ่านระบบทันสมัย ใช้งานง่าย รองรับทุกอุปกรณ์ พร้อมมอบประสบการณ์ที่มีคุณภาพ ปลอดภั��� และน่าเชื่อถือสำหรับผู้ใช้งานชาวไทย.' data-id='856471' data-tier='1' href='https://www.jbo379.com/th/'><img alt='JBO Thailand คือแพลตฟอร์มความบันเทิงออนไลน์ครบวงจร ให้บริการการเดิมพันกีฬา อีสปอร์ต คาสิโนสด และเกมยอดนิยม ผ่านระบบทันสมัย ใช้งานง่าย รองรับทุกอุปกรณ์ พร้อมมอบประสบการณ์ที่มีคุณภาพ ปลอดภั��� และน่าเชื่อถือสำหรับผู้ใช้งานชาวไทย.' src='https://images.opencollective.com/jbo-thailand/d17e84f/avatar.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Social Gaming Platform' data-id='858181' data-tier='1' href='https://coinsmania.com/'><img alt='Social Gaming Platform' src='https://images.opencollective.com/coinsmania/d46d179/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Best hookup sites' data-id='871883' data-tier='1' href='https://www.reddit.com/r/Dating_Decoded/comments/1q5dyin/what_are_the_best_hookup_sites_and_apps_for/'><img alt='Best hookup sites' src='https://images.opencollective.com/best_hookup_sites/d383757/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Social media marketing services' data-id='875901' data-tier='1' href='https://bulkoid.com/buy-tiktok-followers'><img alt='Social media marketing services' src='https://images.opencollective.com/buy-tiktok-followers-174/85bf135/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='At Instant Famous, you can buy Instagram views for reel easily with just a few clicks. Top #1 Insta views and likes service since 2013.' data-id='878405' data-tier='1' href='https://www.instant-famous.com/collections/instagram-reels-views'><img alt='At Instant Famous, you can buy Instagram views for reel easily with just a few clicks. Top #1 Insta views and likes service since 2013.' src='https://images.opencollective.com/buy-instagram-views-instant-famous/8e4b833/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Social Gaming Platform' data-id='886455' data-tier='1' href='https://sweepico.com/page/promo-code/'><img alt='Social Gaming Platform' src='https://images.opencollective.com/sweepico-promo-code/4dd517a/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='superclonewatches.com' data-id='903232' data-tier='1' href='https://superclonewatches.com/'><img alt='superclonewatches.com' src='https://images.opencollective.com/super-clone-watches-com/e26a680/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a>
<a title='Houston Press – Super Clone Watches' data-id='927636' data-tier='1' href='https://www.houstonpress.com/sponsored/top-3-best-websites-for-super-clone-watches-trusted-sellers-reviews/'><img alt='Houston Press – Super Clone Watches' src='https://images.opencollective.com/houston-press-super-clone-watc/911f14c/logo.png' style='object-fit: contain; float: left; margin:12px' height='120' width='120'></a><!--oc-->
</div>

Please note that links to the sponsors above are not direct endorsements nor affiliated with any of contributors of the nodemon project.

# License

MIT [http://rem.mit-license.org](http://rem.mit-license.org)
