/**
 * Application Entry Point
 *
 * Initializes Reactotron in development before mounting the React root.
 */
import { AppRegistry } from 'react-native';
import { name as appName } from './app.json';

if (__DEV__) {
  require('./reactotron.config');
}

const App = require('./src/App').default;

AppRegistry.registerComponent(appName, () => App);
