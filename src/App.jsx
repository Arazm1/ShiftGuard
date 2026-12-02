import './App.css'

import {BrowserRouter, Routes, Route} from 'react-router';
import Page from './view/Page'
import Layout from './components/Layout'


const App = () => {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Page />} />
            </Route>
          </Routes>
    </BrowserRouter>
  )
}

export default App;
